import type { NextConfig } from "next"

// Sign-in pages of user directories (ADR-0048): server-first like the consoles. The browser talks to
// this server only; the OpenID endpoints are passed on by route handlers (app/oauth2, app/.well-known).
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Container images (deploy/docker/console.Dockerfile) run the traced standalone server.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Keep sign-in query strings private and preserve Origin for native form submissions.
          { key: "Referrer-Policy", value: "strict-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), payment=(), publickey-credentials-get=(self), publickey-credentials-create=(self)",
          },
        ],
      },
    ]
  },
}

export default nextConfig
