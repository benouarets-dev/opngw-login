import type { Metadata } from "next"

import { signInWithTotp } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { CodeField } from "@/components/auth/code-field"
import { AuthShell, TextLink, Unavailable } from "@/components/auth/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, withQuery, type SearchParams } from "@/lib/params"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("code.title") }
}

/** The second step after the password: the code of the authenticator app. */
export default async function CodePage({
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
  const step = first(params.step)
  const request = first(params.request)
  const invitation = first(params.invitation)
  return (
    <AuthShell
      context={context}
      title={t("code.title")}
      description={t("code.hint")}
      query={{ step, request, invitation }}
      links={
        <TextLink href={withQuery("/sign-in", { request, invitation })}>
          {t("common.back")}
        </TextLink>
      }
    >
      <ActionForm
        action={signInWithTotp}
        submit={t("signIn.submit")}
        size="lg"
        submitClassName="w-full"
      >
        <input type="hidden" name="step" value={step ?? ""} />
        <input type="hidden" name="invitation" value={invitation ?? ""} />
        <CodeField label={t("code.label")} autoFocus />
      </ActionForm>
    </AuthShell>
  )
}
