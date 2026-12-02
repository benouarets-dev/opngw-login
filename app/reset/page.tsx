import { KeyRoundIcon } from "lucide-react"
import type { Metadata } from "next"

import { ActionForm, PasskeyForm } from "@/components/form"
import { Or, Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { api, getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import type { Reset } from "@/lib/types"

import { resetFinish, resetPassword, resetStart } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("reset.title") }
}

/** New password or passkey with a link from a mail. */
export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const [{ token = "" }, t] = await Promise.all([searchParams, getT()])
  const reset = await api<Reset>(
    `/reset?token=${encodeURIComponent(token)}`
  ).catch(() => null)
  if (!reset)
    return (
      <Shell context={await getContext()} title={t("reset.title")}>
        <p role="alert" className="text-sm">
          {t("reset.invalid")}
        </p>
      </Shell>
    )
  const { context, email, passkey } = reset
  return (
    <Shell
      context={context}
      title={t("reset.title")}
      description={email}
      query={{ token }}
    >
      {passkey && (
        <PasskeyForm
          mode="create"
          start={resetStart}
          finish={resetFinish}
          submit={
            <>
              <KeyRoundIcon data-icon="inline-start" />
              {t("reset.passkey")}
            </>
          }
        >
          <input type="hidden" name="token" value={token} />
        </PasskeyForm>
      )}
      {passkey && context.passwords && <Or />}
      {context.passwords && (
        <ActionForm
          action={resetPassword}
          submit={t("reset.password")}
          variant="outline"
        >
          <input type="hidden" name="token" value={token} />
          {/* For password managers. */}
          <input
            type="email"
            name="username"
            autoComplete="username"
            value={email}
            readOnly
            hidden
          />
          <TextField
            name="password"
            type="password"
            label={t("account.newPassword")}
            hint={t("password.hint")}
            autoComplete="new-password"
            minLength={12}
            required
          />
        </ActionForm>
      )}
    </Shell>
  )
}
