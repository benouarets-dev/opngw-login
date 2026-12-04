import { relayRedirect } from "@/lib/relay"

/**
 * Assertion consumer service: the provider posts the SAML response here (cross-site, so without
 * the browser's cookie). The API verifies it and sends the browser on to `/sso/continue`.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null)
  const response = form?.get("SAMLResponse")
  const relayState = form?.get("RelayState")
  if (typeof response !== "string" || typeof relayState !== "string") {
    return new Response(null, {
      status: 303,
      headers: { Location: "/sign-in?sso=failed", "Cache-Control": "no-store" },
    })
  }
  const json = new Request(request.url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ saml_response: response, relay_state: relayState }),
  })
  return relayRedirect(json, "/login/v1/sso/saml/acs", "/sign-in?sso=failed")
}
