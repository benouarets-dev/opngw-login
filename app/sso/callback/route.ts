import { relayRedirect } from "@/lib/relay"

/** OpenID Connect answer of an organization's provider (enterprise SSO). */
export async function GET(request: Request) {
  return relayRedirect(request, "/login/v1/sso/callback", "/sign-in?sso=failed")
}
