import { relayRedirect } from "@/lib/relay"

/** Completes a SAML sign-in in the browser that started it (this request carries its cookie). */
export async function GET(request: Request) {
  return relayRedirect(request, "/login/v1/sso/continue", "/sign-in?sso=failed")
}
