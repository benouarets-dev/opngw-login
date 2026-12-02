# opngw sign-in pages

Sign-in pages of user directories (ADR-0048), on the domain of each directory (e.g. `id.example.com`):
sign-in, invitations, the own account, and the OpenID endpoints passed on to `opngw-control`. The host
people use selects the directory, and the brand of the directory or application decides the look.

Next.js (App Router), shadcn/ui (`base-nova`) and Tailwind CSS v4; server-first like the consoles: the
browser talks to this server only (`lib/api.ts`, Server Actions in `app/actions.ts`).

| Variable | Meaning |
|---|---|
| `OPNGW_LOGIN_API_URL` | Sign-in API of `opngw-control` (`[login]`), default `http://127.0.0.1:8082` |
| `PORT`, `HOSTNAME` | Listen address (standalone server) |

Gateways reach it through `[login] upstream`; nothing else should. Health check: `/healthz`.

```sh
pnpm install
pnpm dev     # http://localhost:3002; needs [login] with allow_localhost and a directory on localhost:3002
```

## Part of opngw

This app talks to the control plane of [opngw](https://github.com/benouarets-dev/opngw) over its
management API; ADRs referenced here are in that repository (`docs/adr/`). The installation
builds its image from a tagged release of this repository (`Dockerfile`).

```sh
scripts/check.sh   # format, lint, typecheck, build, secret scan
```

## License

[AGPL-3.0-only](LICENSE)
