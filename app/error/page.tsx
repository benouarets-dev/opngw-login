import type { Metadata } from "next"

import { Shell } from "@/components/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("error.title") }
}

const KNOWN = ["unknown_client", "redirect_uri", "invalid_request"] as const

/** A request of an application that cannot be answered to the application. */
export default async function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>
}) {
  const [{ code }, context, t] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
  ])
  const known = KNOWN.find((k) => k === code)
  return (
    <Shell context={context} title={t("error.title")} query={{ code }}>
      <p role="alert" className="text-sm">
        {context
          ? `${known ? `${t(`error.${known}`)} ` : ""}${t("error.other")}`
          : t("error.host")}
      </p>
    </Shell>
  )
}
