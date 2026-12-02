import { NextResponse } from "next/server"

import { ApiError, api } from "@/lib/api"

/** Everything stored about the signed-in person, as a file. */
export async function GET() {
  let data: unknown
  try {
    data = await api("/me/export")
  } catch (error) {
    return new NextResponse(null, {
      status: error instanceof ApiError ? error.status : 502,
    })
  }
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="account.json"',
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  })
}
