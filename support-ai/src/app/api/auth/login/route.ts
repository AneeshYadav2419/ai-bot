import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getAppBaseUrl,
  getAuthCookieOptions,
  isLoopbackHost,
  OAUTH_STATE_COOKIE_NAME,
} from "@/lib/getSession";
import { scalekit } from "@/lib/scalekit";

export async function GET(req: NextRequest) {
  try {
    const baseUrl = getAppBaseUrl(req.url);
    const reqUrl = new URL(req.url);
    const targetUrl = new URL(baseUrl);

    // Ensure the OAuth state cookie is set on the exact origin used for redirect_uri
    // (fixes localhost vs 127.0.0.1 mismatch in local development).
    if (
      reqUrl.origin !== targetUrl.origin &&
      isLoopbackHost(reqUrl.hostname) &&
      isLoopbackHost(targetUrl.hostname) &&
      reqUrl.port === targetUrl.port
    ) {
      return NextResponse.redirect(`${baseUrl}/api/auth/login`);
    }

    const redirectUri = `${baseUrl}/api/auth/callback`;
    const state = randomBytes(32).toString("hex");
    const url = scalekit.getAuthorizationUrl(redirectUri, { state });

    const response = NextResponse.redirect(url);
    response.cookies.set(
      OAUTH_STATE_COOKIE_NAME,
      state,
      getAuthCookieOptions(req, baseUrl, 10 * 60)
    );

    return response;
  } catch (error) {
    console.error(
      "OAuth login initiation failed:",
      error instanceof Error ? error.message : String(error)
    );
    return NextResponse.redirect(new URL("/?auth_error=login_failed", req.url));
  }
}
