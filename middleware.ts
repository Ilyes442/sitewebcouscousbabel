import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isValidLocale, locales, type Locale } from "@/lib/i18n/config";

const PUBLIC_FILE = /\.[^/]+$/;
const isProduction = process.env.NODE_ENV === "production";
const isDevelopment = !isProduction;

const buildSecurityHeaders = (request: NextRequest) => {
  const cspDirectives = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'self' https://www.openstreetmap.org https://maps.google.com https://www.google.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    `connect-src 'self' https://*.tile.openstreetmap.org https://nominatim.openstreetmap.org${isDevelopment ? " ws: wss:" : ""}`,
    "object-src 'none'"
  ];

  // Keep HTTPS-only upgrades in production once the app is behind TLS.
  if (isProduction && request.headers.get("x-forwarded-proto") === "https") {
    cspDirectives.push("upgrade-insecure-requests");
  }

  const csp = cspDirectives.join("; ");

  const headers = new Headers();
  headers.set("Content-Security-Policy", csp);
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set("X-DNS-Prefetch-Control", "off");
  headers.set("Origin-Agent-Cluster", "?1");
  headers.set("X-Permitted-Cross-Domain-Policies", "none");

  const proto = request.headers.get("x-forwarded-proto");
  if (proto === "https") {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }

  return headers;
};

const applySecurityHeaders = (response: NextResponse, request: NextRequest) => {
  const headers = buildSecurityHeaders(request);
  headers.forEach((value, key) => {
    response.headers.set(key, value);
  });

  return response;
};

const resolvePreferredLocale = (request: NextRequest): Locale => {
  const cookieLocale = request.cookies.get("locale")?.value;
  if (cookieLocale && isValidLocale(cookieLocale)) {
    return cookieLocale;
  }

  const header = request.headers.get("accept-language");
  if (header) {
    const browserLocales = header
      .split(",")
      .map((part) => part.split(";")[0]?.trim().toLowerCase())
      .filter(Boolean);

    for (const language of browserLocales) {
      const base = language.split("-")[0] ?? "";
      if (isValidLocale(base)) {
        return base;
      }
    }
  }

  return defaultLocale;
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    PUBLIC_FILE.test(pathname)
  ) {
    return applySecurityHeaders(NextResponse.next(), request);
  }

  const pathnameHasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  if (!pathnameHasLocale) {
    const locale = resolvePreferredLocale(request);
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/${locale}${pathname}`;
    return applySecurityHeaders(NextResponse.redirect(redirectUrl), request);
  }

  const locale = pathname.split("/")[1];
  const response = NextResponse.next();

  if (locale && isValidLocale(locale)) {
    response.cookies.set("locale", locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      httpOnly: true,
      secure: isProduction && request.headers.get("x-forwarded-proto") === "https"
    });
  }

  return applySecurityHeaders(response, request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
