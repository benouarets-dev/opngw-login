import "server-only"

import { forward } from "@/lib/api"

/**
 * Passes a request to the sign-in API, which answers `{"redirect"}`, and sends the browser there
 * (303) with the cookies the API set. Without an answer the browser goes to `fallback`.
 */
export async function relayRedirect(
  request: Request,
  path: string,
  fallback: string
): Promise<Response> {
  const upstream = await forward(request, path)
  const result = upstream.ok ? await upstream.json().catch(() => null) : null
  const target =
    typeof result?.redirect === "string" ? result.redirect : fallback
  const response = new Headers({
    Location: target,
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  })
  for (const cookie of upstream.headers.getSetCookie()) {
    response.append("Set-Cookie", cookie)
  }
  return new Response(null, { status: 303, headers: response })
}
