import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { ActionForm } from "@/components/form"
import { Shell } from "@/components/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

import { signOut } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signOut.submit") }
}

/** Asks before signing out, so no other page can do it. */
export default async function SignOutPage({
  searchParams,
}: {
  searchParams: Promise<{ client_id?: string; uri?: string; state?: string }>
}) {
  const [query, context, t] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
  ])
  if (!context?.user) redirect("/signed-out")
  return (
    <Shell
      context={context}
      title={t("signOut.title")}
      description={t("signOut.hint", { email: context.user })}
      query={query}
    >
      <ActionForm action={signOut} submit={t("signOut.submit")}>
        {/* Checked by the server: only registered addresses are followed. */}
        <input type="hidden" name="client_id" value={query.client_id ?? ""} />
        <input type="hidden" name="uri" value={query.uri ?? ""} />
        <input type="hidden" name="state" value={query.state ?? ""} />
      </ActionForm>
    </Shell>
  )
}
