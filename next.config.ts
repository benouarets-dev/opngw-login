import type { NextConfig } from "next"

// Sign-in pages of user directories (ADR-0048): server-first like the consoles. The browser talks to
// this server only; the OpenID endpoints are passed on by route handlers (app/oauth2, app/.well-known).
const nextConfig: NextConfig = {
  // Hosts that may load dev resources (hot reload, chunks) when the dev server runs behind a
  // proxy or on another host, e.g. DEV_ORIGINS=app.dev.opngw.lab,*.dev.opngw.lab
  allowedDevOrigins: (process.env.DEV_ORIGINS ?? "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean),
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
