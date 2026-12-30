import { NextRequest, NextResponse } from "next/server";

const publicRoutes = [
  "/",
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/demo-otp",
  "/payment/callback",
];
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const authenticated = Boolean(
    request.cookies.get("vp_access_token")?.value ||
      request.cookies.get("vp_refresh_token")?.value,
  );
  const isPublic = publicRoutes.includes(path);
  if (!authenticated && !isPublic)
    return NextResponse.redirect(
      new URL(`/login?next=${encodeURIComponent(path)}`, request.url),
    );
  if (authenticated && ["/login", "/register"].includes(path))
    return NextResponse.redirect(new URL("/dashboard", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
