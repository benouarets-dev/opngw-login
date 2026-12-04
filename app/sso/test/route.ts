import { relayRedirect } from "@/lib/relay"

/** Opens a test sign-in of an SSO connection and sends the browser on to the provider. */
export async function GET(request: Request) {
  return relayRedirect(request, "/login/v1/sso/test", "/sign-in?sso=failed")
}
