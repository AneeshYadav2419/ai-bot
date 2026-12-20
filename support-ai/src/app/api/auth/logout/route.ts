import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  getAppBaseUrl,
  getAuthCookieOptions,
  OAUTH_STATE_COOKIE_NAME,
} from "@/lib/getSession";

function clearAuthCookies(
  req: NextRequest,
  baseUrl: string,
  response: NextResponse
): NextResponse {
  const cookieOptions = getAuthCookieOptions(req, baseUrl, 0);
  response.cookies.set(AUTH_COOKIE_NAME, "", cookieOptions);
  response.cookies.set(OAUTH_STATE_COOKIE_NAME, "", cookieOptions);
  return response;
}

export async function GET(req: NextRequest) {
  const baseUrl = getAppBaseUrl(req.url);
  return clearAuthCookies(req, baseUrl, NextResponse.redirect(`${baseUrl}/`));
}

export async function POST(req: NextRequest) {
  const baseUrl = getAppBaseUrl(req.url);
  return clearAuthCookies(req, baseUrl, NextResponse.json({ success: true }));
}
