"use client"

import * as React from "react"

import { finishTotp, startTotp } from "@/app/actions"
import {
  ActionForm,
  FormResult,
  SubmitButton,
} from "@/components/auth/action-form"
import { CodeField } from "@/components/auth/code-field"
import { CopyButton } from "@/components/auth/copy-button"
import { useI18n } from "@/lib/i18n/client"

/** Switching the authenticator app on: get a key (QR code), then confirm with a code of the app. */
export function TotpSetup() {
  const { t } = useI18n()
  const [state, run] = React.useActionState(startTotp, undefined)
  if (!state?.totp)
    return (
      <form action={run} className="flex flex-col gap-4">
        <SubmitButton variant="outline" className="self-start">
          {t("totp.start")}
        </SubmitButton>
        <FormResult state={state} />
      </form>
    )
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{t("totp.scan")}</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL made by this server */}
        <img
          src={state.totp.qr}
          alt={t("totp.qr")}
          className="size-44 shrink-0 rounded-lg border bg-white p-1"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{t("totp.key")}</span>
            <span className="flex items-center gap-2 rounded-md border bg-muted/50 px-2 py-1.5">
              <code className="flex-1 font-mono text-xs break-all select-all">
                {state.totp.secret}
              </code>
              <CopyButton value={state.totp.secret} />
            </span>
          </div>
          <ActionForm
            action={finishTotp}
            submit={t("totp.finish")}
            submitClassName="self-start"
          >
            <CodeField id="totp-code" label={t("totp.enter")} />
          </ActionForm>
        </div>
      </div>
    </div>
  )
}
