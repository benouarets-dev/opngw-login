import type { Metadata } from "next"

import { ActionForm } from "@/components/form"
import { Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

import { signInWithTotp } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("code.title") }
}

/** Authenticator code after a password or external sign-in. */
export default async function CodePage({
  searchParams,
}: {
  searchParams: Promise<{
    step?: string
    request?: string
    invitation?: string
  }>
}) {
  const [{ step, request, invitation }, context, t] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
  ])
  const back = new URLSearchParams()
  if (request) back.set("request", request)
  if (invitation) back.set("invitation", invitation)
  return (
    <Shell
      context={context}
      title={t("code.title")}
      description={t("code.hint")}
      query={{ step, request, invitation }}
      footer={
        <a
          href={back.size ? `/sign-in?${back}` : "/sign-in"}
          className="font-medium text-link underline-offset-4 hover:underline"
        >
          {t("common.back")}
        </a>
      }
    >
      <ActionForm action={signInWithTotp} submit={t("signIn.submit")}>
        <input type="hidden" name="step" value={step ?? ""} />
        <input type="hidden" name="invitation" value={invitation ?? ""} />
        <TextField
          name="code"
          label={t("code.label")}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={10}
          autoFocus
          required
        />
      </ActionForm>
    </Shell>
  )
}
