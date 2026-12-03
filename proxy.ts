import { NextResponse, type NextRequest } from "next/server"

import { LANGUAGE_COOKIE, isLanguage } from "@/lib/language"

/** Sets a per-request nonce and a strict Content Security Policy, and passes on what the layout needs. */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64")
  const isDev = process.env.NODE_ENV === "development"
  const https =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https"
  const csp = [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // Development: the Next.js dev overlay injects <style> without a nonce (a nonce would disable
    // 'unsafe-inline'); production keeps nonce-only styles.
    isDev ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    // Colors of the brand are style attributes; inline <style> and <script> stay blocked.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(https ? ["upgrade-insecure-requests"] : []),
  ].join("; ")

  const { searchParams } = request.nextUrl
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-nonce", nonce)
  requestHeaders.set("Content-Security-Policy", csp)
  // The layout shows the brand of the application the request belongs to.
  requestHeaders.set("x-sign-in-request", searchParams.get("request") ?? "")
  const invitation =
    request.nextUrl.pathname === "/invitation"
      ? searchParams.get("token")
      : ["/sign-in", "/code"].includes(request.nextUrl.pathname)
        ? searchParams.get("invitation")
        : null
  requestHeaders.set("x-sign-in-invitation", invitation ?? "")
  const language = searchParams.get("lang")
  if (isLanguage(language)) requestHeaders.set("x-sign-in-language", language)
  else requestHeaders.delete("x-sign-in-language")
  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set("Content-Security-Policy", csp)
  if (isLanguage(language)) {
    response.cookies.set(LANGUAGE_COOKIE, language, {
      path: "/",
      sameSite: "lax",
      secure: https,
      httpOnly: true,
      maxAge: 365 * 24 * 3600,
    })
  }
  return response
}

export const config = {
  matcher: [
    {
      // Pages only: OpenID endpoints and pictures bring their own headers.
      source:
        "/((?!oauth2|\\.well-known|assets|brand|healthz|_next/static|_next/image).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
}
