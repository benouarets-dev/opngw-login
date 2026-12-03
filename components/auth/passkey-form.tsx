"use client"

import { KeyRoundIcon } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { FormResult, SubmitButton } from "@/components/auth/action-form"
import type { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n/client"
import type { Ceremony, FormState } from "@/lib/types"
import { cn } from "@/lib/utils"
import { createPasskey, getPasskey, passkeysSupported } from "@/lib/webauthn"

type Started = { ceremony: Ceremony } | { error: string }
type ButtonProps = React.ComponentProps<typeof Button>

/**
 * A passkey ceremony: start (Server Action) → the browser's prompt → finish (Server Action). A
 * redirect is a navigation of the browser (the application may be anywhere). Needs JavaScript.
 */
export function PasskeyForm({
  mode,
  start,
  finish,
  submit,
  variant,
  size,
  submitClassName,
  className,
  children,
}: {
  mode: "create" | "get"
  start: (formData: FormData) => Promise<Started>
  finish: (
    ceremonyId: string,
    credential: unknown,
    formData: FormData
  ) => Promise<FormState>
  submit: React.ReactNode
  variant?: ButtonProps["variant"]
  size?: ButtonProps["size"]
  submitClassName?: string
  className?: string
  children?: React.ReactNode
}) {
  const { t } = useI18n()
  const [state, setState] = React.useState<FormState>()
  const [pending, startTransition] = React.useTransition()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setState(undefined)
    startTransition(async () => {
      if (!passkeysSupported()) {
        setState({ error: t("signIn.unsupported") })
        return
      }
      const started = await start(formData)
      if ("error" in started) {
        setState({ error: started.error })
        return
      }
      let credential: unknown
      try {
        credential =
          mode === "create"
            ? await createPasskey(started.ceremony.options)
            : await getPasskey(started.ceremony.options)
      } catch {
        setState({ error: t("signIn.cancelled") })
        return
      }
      const result = await finish(
        started.ceremony.ceremony_id,
        credential,
        formData
      )
      if (result?.redirect) {
        window.location.assign(result.redirect)
        return
      }
      if (result?.ok) {
        toast.success(t("common.saved"))
        form.reset()
      }
      setState(result)
    })
  }

  return (
    <form onSubmit={onSubmit} className={cn("flex flex-col gap-4", className)}>
      {children}
      <SubmitButton
        pending={pending}
        variant={variant}
        size={size}
        className={submitClassName}
      >
        {!pending && <KeyRoundIcon data-icon="inline-start" />}
        {submit}
      </SubmitButton>
      <FormResult state={state} />
    </form>
  )
}
