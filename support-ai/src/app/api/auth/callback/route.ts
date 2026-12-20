import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  getAppBaseUrl,
  getAuthCookieOptions,
  OAUTH_STATE_COOKIE_NAME,
} from "@/lib/getSession";
import { scalekit } from "@/lib/scalekit";

function statesMatch(expected: string, received: string): boolean {
  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(received, "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, receivedBuf);
}

export async function GET(req: NextRequest) {
  const baseUrl = getAppBaseUrl(req.url);
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  const clearStateCookie = (res: NextResponse) => {
    res.cookies.set(OAUTH_STATE_COOKIE_NAME, "", getAuthCookieOptions(req, baseUrl, 0));
    return res;
  };

  if (errorParam) {
    console.error("OAuth provider returned error:", errorParam, errorDescription ?? "");
    return clearStateCookie(
      NextResponse.redirect(`${baseUrl}/?auth_error=access_denied`)
    );
  }

  if (!code) {
    console.error("OAuth callback missing authorization code.");
    return clearStateCookie(
      NextResponse.redirect(`${baseUrl}/?auth_error=missing_code`)
    );
  }

  const storedState = req.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;
  if (!storedState || !state || !statesMatch(storedState, state)) {
    console.error("OAuth callback state validation failed:", {
      hasStoredState: Boolean(storedState),
      hasQueryState: Boolean(state),
    });
    return clearStateCookie(
      NextResponse.redirect(`${baseUrl}/?auth_error=invalid_state`)
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/auth/callback`;
    const session = await scalekit.authenticateWithCode(code, redirectUri);

    const maxAgeSeconds =
      typeof session.expiresIn === "number" && session.expiresIn > 0
        ? session.expiresIn
        : 24 * 60 * 60;

    const response = NextResponse.redirect(`${baseUrl}/dashboard`);
    response.cookies.set(
      AUTH_COOKIE_NAME,
      session.accessToken,
      getAuthCookieOptions(req, baseUrl, maxAgeSeconds)
    );

    return clearStateCookie(response);
  } catch (error) {
    console.error(
      "OAuth callback authentication failed:",
      error instanceof Error ? error.message : String(error)
    );
    return clearStateCookie(
      NextResponse.redirect(`${baseUrl}/?auth_error=callback_failed`)
    );
  }
}
