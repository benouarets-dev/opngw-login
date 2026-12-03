import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { signUp } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { TextField } from "@/components/auth/fields"
import { ProviderButtons } from "@/components/auth/provider-buttons"
import { AuthShell, Or, TextLink, Unavailable } from "@/components/auth/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, withQuery, type SearchParams } from "@/lib/params"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signUp.title") }
}

/** Self sign-up: a mail with a link (the answer does not tell whether an account exists). */
export default async function SignUpPage({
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
  if (!context.sign_up) notFound()
  const request = first(params.request)
  const providers = context.providers.filter((provider) => provider.sign_up)
  return (
    <AuthShell
      context={context}
      title={t("signUp.title")}
      description={t("signUp.hint")}
      query={{ request }}
      links={
        <>
          <span>{t("signUp.hasAccount")}</span>
          <TextLink href={withQuery("/sign-in", { request })}>
            {t("signIn.submit")}
          </TextLink>
        </>
      }
    >
      {providers.length > 0 && (
        <>
          <ProviderButtons providers={providers} request={request} />
          <Or />
        </>
      )}
      <ActionForm
        action={signUp}
        submit={t("signUp.submit")}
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
