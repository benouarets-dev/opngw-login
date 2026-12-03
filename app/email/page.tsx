import type { Metadata } from "next"

import { confirmEmail } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { AuthShell, Unavailable } from "@/components/auth/shell"
import { api, getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, type SearchParams } from "@/lib/params"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("email.title") }
}

/** Confirms a new address with a button: mail scanners open links, they do not press buttons. */
export default async function EmailPage({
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
  const token = first(params.token) ?? ""
  const pending = token
    ? await api<{ email: string }>(
        `/email?token=${encodeURIComponent(token)}`
      ).catch(() => null)
    : null
  if (!pending)
    return (
      <Unavailable
        context={context}
        title={t("email.title")}
        text={t("email.invalid")}
      />
    )
  return (
    <AuthShell
      context={context}
      title={t("email.title")}
      description={t("email.hint", { email: pending.email })}
      query={{ token }}
    >
      <ActionForm
        action={confirmEmail}
        submit={t("email.submit")}
        size="lg"
        submitClassName="w-full"
      >
        <input type="hidden" name="token" value={token} />
      </ActionForm>
    </AuthShell>
  )
}
