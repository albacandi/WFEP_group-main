import createIntlMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { verifySessionToken, SESSION_COOKIE } from "./lib/session-edge";

const intlMiddleware = createIntlMiddleware(routing);

const publicPaths = [
  "/sign-in",
  "/sign-up",
  "/talent",
  "/freelancers",
  "/portfolio-tips",
  "/pricing-guide",
  "/about",
  "/trust-and-safety",
  "/contact",
];

const publicApiPaths = [
  "/api/auth",
  "/api/messages",
  "/api/webhooks",
];

function stripLocale(pathname: string): string {
  const segments = pathname.split("/");
  if (segments[1] === "en" || segments[1] === "zh-TW") {
    return "/" + segments.slice(2).join("/");
  }
  return pathname;
}

function isPublicPath(pathname: string): boolean {
  const path = stripLocale(pathname);
  if (path === "/" || path === "") return true;
  return publicPaths.some((p) => path === p || path.startsWith(p + "/"));
}

function isPublicApi(pathname: string): boolean {
  return publicApiPaths.some((p) => pathname.startsWith(p));
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    if (isPublicApi(pathname)) {
      return NextResponse.next();
    }
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const session = await verifySessionToken(token);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (!isPublicPath(pathname)) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!token) {
      const locale = pathname.split("/")[1] || "en";
      const signInUrl = new URL(`/${locale}/sign-in`, request.url);
      signInUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(signInUrl);
    }
    const session = await verifySessionToken(token);
    if (!session) {
      const locale = pathname.split("/")[1] || "en";
      const signInUrl = new URL(`/${locale}/sign-in`, request.url);
      return NextResponse.redirect(signInUrl);
    }
    if (pathname.includes("/admin") && session.role !== "ADMIN") {
      const locale = pathname.split("/")[1] || "en";
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
