import { forward } from "@/lib/api"

/** Pictures of the brand. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ owner: string; kind: string }> }
) {
  const { owner, kind } = await params
  return forward(
    request,
    `/login/v1/assets/${encodeURIComponent(owner)}/${encodeURIComponent(kind)}`
  )
}
