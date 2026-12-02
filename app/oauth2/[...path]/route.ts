import { forward } from "@/lib/api"

type Params = { params: Promise<{ path: string[] }> }

/** OpenID endpoints of the directory. */
async function handle(request: Request, { params }: Params) {
  const { path } = await params
  return forward(request, `/oauth2/${path.map(encodeURIComponent).join("/")}`)
}

export { handle as GET, handle as POST, handle as OPTIONS }
