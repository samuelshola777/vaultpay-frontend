import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "vp_access_token";
const REFRESH_COOKIE = "vp_refresh_token";
const BROWSER_OWNER_COOKIE = "vp_browser_owner";
const BROWSER_OWNER_HEADER = "X-VaultPay-Browser-Owner";
const BROWSER_ACCOUNT_PATH = "api/v1/users/public/browser/";
const API_URL = (
  process.env.VAULTPAY_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8080"
).replace(/\/$/, "");
type Context = { params: Promise<{ path: string[] }> };

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
async function parseJson(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { success: false, message: text, data: null };
  }
}
async function backendFetch(
  path: string,
  request: NextRequest,
  accessToken?: string,
  body?: string,
  browserOwner?: string,
) {
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const idempotency = request.headers.get("idempotency-key");
  if (contentType) headers.set("Content-Type", contentType);
  if (idempotency) headers.set("Idempotency-Key", idempotency);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  if (browserOwner) headers.set(BROWSER_OWNER_HEADER, browserOwner);
  return fetch(`${API_URL}/${path}${request.nextUrl.search}`, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : body,
    cache: "no-store",
  });
}
async function forward(request: NextRequest, context: Context) {
  const { path } = await context.params;
  const backendPath = path.join("/");
  const browserAccount = backendPath.startsWith(BROWSER_ACCOUNT_PATH);
  const fetchSite = request.headers.get("sec-fetch-site");
  if (browserAccount && fetchSite && fetchSite !== "same-origin") {
    return NextResponse.json(
      { success: false, message: "Open VaultPay to continue.", data: null },
      { status: 403 },
    );
  }
  const store = await cookies();
  const body = ["GET", "HEAD"].includes(request.method)
    ? undefined
    : await request.text();
  let accessToken = store.get(ACCESS_COOKIE)?.value;
  let response: Response;
  let refreshed: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  } | null = null;
  try {
    response = await backendFetch(
      backendPath, request, accessToken, body,
      browserAccount ? store.get(BROWSER_OWNER_COOKIE)?.value : undefined,
    );
    if (
      response.status === 401 &&
      store.get(REFRESH_COOKIE)?.value &&
      !backendPath.includes("/public/")
    ) {
      const refreshResponse = await fetch(
        `${API_URL}/api/v1/users/public/refresh-token`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            refreshToken: store.get(REFRESH_COOKIE)?.value,
          }),
          cache: "no-store",
        },
      );
      const refreshBody = await parseJson(refreshResponse);
      if (refreshResponse.ok && refreshBody?.data?.accessToken) {
        refreshed = refreshBody.data;
        accessToken = refreshed!.accessToken;
        response = await backendFetch(backendPath, request, accessToken, body);
      }
    }
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "VaultPay backend is unavailable",
        data: null,
      },
      { status: 502 },
    );
  }
  const parsed = await parseJson(response);
  const authData = parsed?.data;
  const tokens = authData?.accessToken
    ? {
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken,
        expiresIn: authData.expiresIn,
      }
    : null;
  if (tokens) {
    delete authData.accessToken;
    delete authData.refreshToken;
  }
  const outgoing =
    response.status === 204
      ? new NextResponse(null, { status: response.status })
      : NextResponse.json(parsed, { status: response.status });
  if (browserAccount) {
    outgoing.headers.set("Cache-Control", "no-store");
    const owner = response.headers.get(BROWSER_OWNER_HEADER);
    if (response.ok && backendPath === BROWSER_ACCOUNT_PATH + "register" && owner) {
      outgoing.cookies.set(BROWSER_OWNER_COOKIE, owner, cookieOptions(30 * 24 * 60 * 60));
    }
    if (response.ok && backendPath === BROWSER_ACCOUNT_PATH + "reset-password") {
      outgoing.cookies.delete(ACCESS_COOKIE);
      outgoing.cookies.delete(REFRESH_COOKIE);
    }
  }
  if (
    (backendPath.endsWith("/login") ||
      backendPath.endsWith("/refresh-token")) &&
    response.ok &&
    tokens?.accessToken
  ) {
    outgoing.cookies.set(
      ACCESS_COOKIE,
      tokens.accessToken,
      cookieOptions(tokens.expiresIn || 3600),
    );
    outgoing.cookies.set(
      REFRESH_COOKIE,
      tokens.refreshToken,
      cookieOptions(7 * 24 * 60 * 60),
    );
  }
  if (refreshed) {
    outgoing.cookies.set(
      ACCESS_COOKIE,
      refreshed.accessToken,
      cookieOptions(refreshed.expiresIn || 3600),
    );
    outgoing.cookies.set(
      REFRESH_COOKIE,
      refreshed.refreshToken,
      cookieOptions(7 * 24 * 60 * 60),
    );
  }
  if (backendPath.endsWith("/logout")) {
    outgoing.cookies.delete(ACCESS_COOKIE);
    outgoing.cookies.delete(REFRESH_COOKIE);
  }
  if (response.status === 401 && !refreshed) {
    outgoing.cookies.delete(ACCESS_COOKIE);
    outgoing.cookies.delete(REFRESH_COOKIE);
  }
  return outgoing;
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
