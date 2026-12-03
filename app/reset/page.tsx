import type { Metadata } from "next"

import { resetFinish, resetPassword, resetStart } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { TextField, UsernameField } from "@/components/auth/fields"
import { PasskeyForm } from "@/components/auth/passkey-form"
import { AuthShell, Or, Unavailable } from "@/components/auth/shell"
import { api, getContext, normalize } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, type SearchParams } from "@/lib/params"
import type { Reset } from "@/lib/types"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("reset.title") }
}

/** The link of the reset mail: a new passkey and/or a new password. */
export default async function ResetPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [params, t] = await Promise.all([searchParams, getT()])
  const token = first(params.token) ?? ""
  const reset = token
    ? await api<Reset>(`/reset?token=${encodeURIComponent(token)}`).catch(
        () => null
      )
    : null
  const context = normalize(reset?.context)
  if (!reset || !context)
    return (
      <Unavailable
        context={await getContext()}
        title={t("reset.title")}
        text={t("reset.invalid")}
      />
    )
  return (
    <AuthShell
      context={context}
      title={t("reset.title")}
      description={reset.email}
      query={{ token }}
    >
      {reset.passkey && (
        <PasskeyForm
          mode="create"
          start={resetStart}
          finish={resetFinish}
          submit={t("reset.passkey")}
          size="lg"
          submitClassName="w-full"
        >
          <input type="hidden" name="token" value={token} />
        </PasskeyForm>
      )}
      {reset.passkey && context.passwords && <Or />}
      {context.passwords && (
        <ActionForm
          action={resetPassword}
          submit={t("reset.password")}
          variant={reset.passkey ? "outline" : "default"}
          size="lg"
          submitClassName="w-full"
        >
          <input type="hidden" name="token" value={token} />
          <UsernameField email={reset.email} />
          <TextField
            name="password"
            type="password"
            label={t("account.newPassword")}
            description={t("password.hint")}
            autoComplete="new-password"
            minLength={12}
            required
          />
        </ActionForm>
      )}
    </AuthShell>
  )
}
