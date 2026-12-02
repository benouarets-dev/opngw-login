import { forward } from "@/lib/api"

/** Returns the browser to the pending application or the next local sign-in step. */
export async function GET(request: Request) {
  const upstream = await forward(request, "/login/v1/federation/callback")
  const result = upstream.ok ? await upstream.json() : null
  const response = new Headers({
    Location: result?.redirect ?? "/sign-in?federation=failed",
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  })
  for (const cookie of upstream.headers.getSetCookie()) {
    response.append("Set-Cookie", cookie)
  }
  return new Response(null, { status: 303, headers: response })
}
