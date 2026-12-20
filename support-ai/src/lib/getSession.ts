import { createPublicKey, verify, type JsonWebKey } from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { GetUserResponse } from "@scalekit-sdk/node/lib/pkg/grpc/scalekit/v1/users/users_pb";
import { scalekit } from "./scalekit";

interface AccessTokenClaims {
  sub?: string;
  email?: string;
  iss?: string;
  exp?: number;
  nbf?: number;
  [key: string]: unknown;
}

interface ScalekitJwk extends JsonWebKey {
  kid?: string;
  alg?: string;
  kty?: string;
  use?: string;
}

export const AUTH_COOKIE_NAME = "access_token";
export const OAUTH_STATE_COOKIE_NAME = "oauth_state";

const JWT_CLOCK_TOLERANCE_SECONDS = 60;
const JWKS_CACHE_TTL_MS = 10 * 60 * 1000;

let jwksCache: { envUrl: string; keys: ScalekitJwk[]; fetchedAt: number } | null = null;

export function getAppBaseUrl(requestUrl?: string): string {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, "");
  }
  if (requestUrl) {
    return new URL(requestUrl).origin;
  }
  return "http://localhost:3000";
}

export function isSecureRequest(req: NextRequest, baseUrl?: string): boolean {
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) {
    return forwardedProto === "https";
  }

  try {
    if (new URL(req.url).protocol === "https:") {
      return true;
    }
  } catch {
    // Fall through to baseUrl check
  }

  if (baseUrl) {
    try {
      return new URL(baseUrl).protocol === "https:";
    } catch {
      return false;
    }
  }

  return false;
}

export function getAuthCookieOptions(req: NextRequest, baseUrl: string, maxAge: number) {
  return {
    httpOnly: true,
    maxAge,
    secure: isSecureRequest(req, baseUrl),
    sameSite: "lax" as const,
    path: "/",
  };
}

export function isLoopbackHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

async function fetchScalekitJwks(forceRefresh = false): Promise<{
  envUrl: string;
  keys: ScalekitJwk[];
}> {
  const envUrl = process.env.SCALEKIT_ENVIRONMENT_URL?.trim().replace(/\/+$/, "") ?? "";
  if (!envUrl) {
    throw new Error("SCALEKIT_ENVIRONMENT_URL is not configured.");
  }

  if (
    !forceRefresh &&
    jwksCache &&
    jwksCache.envUrl === envUrl &&
    Date.now() - jwksCache.fetchedAt < JWKS_CACHE_TTL_MS
  ) {
    return { envUrl, keys: jwksCache.keys };
  }

  const response = await fetch(`${envUrl}/keys`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch Scalekit JWKS (${response.status}).`);
  }

  const data = (await response.json()) as { keys?: ScalekitJwk[] };
  if (!Array.isArray(data.keys) || data.keys.length === 0) {
    throw new Error("Scalekit JWKS response did not contain any keys.");
  }

  jwksCache = { envUrl, keys: data.keys, fetchedAt: Date.now() };
  return { envUrl, keys: data.keys };
}

function decodeBase64UrlJson<T>(segment: string): T {
  return JSON.parse(Buffer.from(segment, "base64url").toString("utf8")) as T;
}

async function verifyTokenWithClockTolerance(
  token: string,
  toleranceSeconds: number
): Promise<AccessTokenClaims> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid JWT structure.");
  }

  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSegment);
  const claims = decodeBase64UrlJson<AccessTokenClaims>(payloadSegment);

  if (header.alg !== "RS256") {
    throw new Error(`Unsupported JWT algorithm: ${String(header.alg)}`);
  }

  let { envUrl, keys } = await fetchScalekitJwks(false);
  let matchingKeys = keys.filter(
    (jwk) =>
      jwk.kty === "RSA" &&
      (!header.kid || jwk.kid === header.kid) &&
      (!jwk.alg || jwk.alg === "RS256")
  );

  if (matchingKeys.length === 0 && header.kid) {
    ({ envUrl, keys } = await fetchScalekitJwks(true));
    matchingKeys = keys.filter(
      (jwk) =>
        jwk.kty === "RSA" &&
        jwk.kid === header.kid &&
        (!jwk.alg || jwk.alg === "RS256")
    );
  }

  if (matchingKeys.length === 0) {
    throw new Error("No matching signing key found in Scalekit JWKS.");
  }

  const signedContent = Buffer.from(`${headerSegment}.${payloadSegment}`, "utf8");
  const signature = Buffer.from(signatureSegment, "base64url");

  const signatureValid = matchingKeys.some((jwk) => {
    try {
      const publicKey = createPublicKey({ key: jwk, format: "jwk" });
      return verify("RSA-SHA256", signedContent, publicKey, signature);
    } catch {
      return false;
    }
  });

  if (!signatureValid) {
    throw new Error("JWT signature verification failed.");
  }

  if (claims.iss) {
    const expectedOrigin = new URL(envUrl).origin;
    const issuerOrigin = new URL(claims.iss).origin;
    if (issuerOrigin !== expectedOrigin) {
      throw new Error("JWT issuer mismatch.");
    }
  }

  const nowSeconds = Math.floor(Date.now() / 1000);

  if (typeof claims.exp === "number" && nowSeconds - toleranceSeconds > claims.exp) {
    throw new Error("JWT has expired.");
  }

  if (typeof claims.nbf === "number" && nowSeconds + toleranceSeconds < claims.nbf) {
    const skewSeconds = claims.nbf - nowSeconds;
    throw new Error(
      `JWT nbf is ${skewSeconds}s in the future (tolerance ${toleranceSeconds}s). Please sync your system clock.`
    );
  }

  return claims;
}

async function validateAccessToken(token: string): Promise<AccessTokenClaims> {
  try {
    return await scalekit.validateToken<AccessTokenClaims>(token);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("nbf")) {
      return await verifyTokenWithClockTolerance(token, JWT_CLOCK_TOLERANCE_SECONDS);
    }
    throw error;
  }
}

export async function getSession(): Promise<GetUserResponse | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const claims = await validateAccessToken(token);
    if (!claims?.sub || typeof claims.sub !== "string") {
      console.warn("Session validation failed: token is missing sub claim.");
      return null;
    }

    const userResponse = await scalekit.user.getUser(claims.sub);
    if (!userResponse?.user?.id) {
      console.warn("Session validation failed: user not found for token subject.");
      return null;
    }

    return userResponse;
  } catch (error) {
    console.warn(
      "Session validation failed:",
      error instanceof Error ? error.message : String(error)
    );
    return null;
  }
}
