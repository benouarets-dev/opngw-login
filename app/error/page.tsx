import { TriangleAlertIcon } from "lucide-react"
import type { Metadata } from "next"

import { AuthShell, Unavailable } from "@/components/auth/shell"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getContext } from "@/lib/api"
import type { MessageKey } from "@/lib/i18n"
import { getT } from "@/lib/i18n/server"
import { first, type SearchParams } from "@/lib/params"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("error.title") }
}

const KNOWN: Record<string, MessageKey> = {
  unknown_client: "error.unknown_client",
  redirect_uri: "error.redirect_uri",
  invalid_request: "error.invalid_request",
}

/** An application sent people here with a request that cannot be served. */
export default async function ErrorPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [params, context, t] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
  ])
  if (!context) return <Unavailable />
  const code = first(params.code)
  const known = code ? KNOWN[code] : undefined
  return (
    <AuthShell context={context} title={t("error.title")} query={{ code }}>
      <Alert variant="destructive" role="alert">
        <TriangleAlertIcon />
        <AlertDescription>
          {known ? `${t(known)} ` : ""}
          {t("error.other")}
        </AlertDescription>
      </Alert>
    </AuthShell>
  )
}
