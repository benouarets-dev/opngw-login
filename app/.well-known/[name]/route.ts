import { forward } from "@/lib/api"

/** Discovery documents of the directory. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params
  return forward(request, `/.well-known/${encodeURIComponent(name)}`)
}
