import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { signOut } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { AuthShell, Unavailable } from "@/components/auth/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, type SearchParams } from "@/lib/params"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signOut.submit") }
}

/** Sign-out asked for by an application: confirmed with a button, so no page can sign out by GET. */
export default async function SignOutPage({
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
  if (!context.user) redirect("/signed-out")
  const query = {
    client_id: first(params.client_id),
    uri: first(params.uri),
    state: first(params.state),
  }
  return (
    <AuthShell
      context={context}
      title={t("signOut.title")}
      description={t("signOut.hint", { email: context.user })}
      query={query}
    >
      <ActionForm
        action={signOut}
        submit={t("signOut.submit")}
        size="lg"
        submitClassName="w-full"
      >
        {Object.entries(query).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value ?? ""} />
        ))}
      </ActionForm>
    </AuthShell>
  )
}
