import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { requestReset } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { TextField } from "@/components/auth/fields"
import { AuthShell, TextLink, Unavailable } from "@/components/auth/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, withQuery, type SearchParams } from "@/lib/params"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("reset.title") }
}

/** Asks for a link to set a new password or passkey. */
export default async function ForgotPage({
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
  if (!context.mail) notFound()
  const request = first(params.request)
  return (
    <AuthShell
      context={context}
      title={t("reset.title")}
      description={t("reset.hint")}
      query={{ request }}
      links={
        <TextLink href={withQuery("/sign-in", { request })}>
          {t("common.back")}
        </TextLink>
      }
    >
      <ActionForm
        action={requestReset}
        submit={t("reset.submit")}
        size="lg"
        submitClassName="w-full"
      >
        <input type="hidden" name="request" value={request ?? ""} />
        <TextField
          name="email"
          type="email"
          label={t("common.email")}
          placeholder={t("signIn.emailPlaceholder")}
          autoComplete="email"
          defaultValue={context.login_hint ?? ""}
          required
        />
      </ActionForm>
    </AuthShell>
  )
}
