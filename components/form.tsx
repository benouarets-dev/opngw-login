"use client"

import * as React from "react"
import { useFormStatus } from "react-dom"

import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useI18n } from "@/lib/i18n/client"
import type { Ceremony, FormState } from "@/lib/types"
import { createPasskey, getPasskey, passkeysSupported } from "@/lib/webauthn"

type Action = (state: FormState, formData: FormData) => Promise<FormState>
type ButtonProps = React.ComponentProps<typeof Button>

function Message({ state }: { state: FormState }) {
  const { t } = useI18n()
  if (state?.error)
    return (
      <Alert variant="destructive" role="alert">
        <AlertDescription>{state.error}</AlertDescription>
      </Alert>
    )
  if (state?.codes)
    return (
      <div role="status" className="flex flex-col gap-2">
        <p className="text-sm">{t("account.recoveryShown")}</p>
        <ul className="grid grid-cols-1 gap-1 rounded-lg border p-3 font-mono text-sm sm:grid-cols-2">
          {state.codes.map((code) => (
            <li key={code} className="select-all">
              {code}
            </li>
          ))}
        </ul>
      </div>
    )
  if (state?.link)
    return (
      <div role="status" className="flex flex-col gap-2">
        <p className="text-sm">{t("org.link")}</p>
        <code className="rounded-lg border p-3 text-xs break-all select-all">
          {state.link}
        </code>
      </div>
    )
  if (state?.sent)
    return (
      <p role="status" className="text-sm">
        {t("common.sent")}
      </p>
    )
  if (state?.totp)
    return (
      <div role="status" className="flex flex-col gap-3">
        <p className="text-sm">{t("totp.scan")}</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- made by this server */}
        <img
          src={state.totp.qr}
          alt={t("totp.qr")}
          className="size-44 rounded-lg border bg-white"
        />
        <code className="text-xs break-all select-all">
          {state.totp.secret}
        </code>
      </div>
    )
  if (state?.ok)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t("common.saved")}
      </p>
    )
  return null
}

export function Submit({ children, ...props }: Omit<ButtonProps, "type">) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} aria-busy={pending} {...props}>
      {pending && <Spinner />}
      {children}
    </Button>
  )
}

/** A form with a Server Action; works without JavaScript. */
export function ActionForm({
  action,
  submit,
  variant,
  size,
  className,
  confirm,
  children,
}: {
  action: Action
  submit: React.ReactNode
  variant?: ButtonProps["variant"]
  size?: ButtonProps["size"]
  className?: string
  /** Asks before submitting. */
  confirm?: { title: string; text: string }
  children?: React.ReactNode
}) {
  const { t } = useI18n()
  const [state, formAction] = React.useActionState(action, undefined)
  const form = React.useId()
  return (
    <form
      id={form}
      action={formAction}
      className={className ?? "flex flex-col gap-4"}
    >
      {children}
      {confirm ? (
        <AlertDialog>
          <AlertDialogTrigger
            render={<Button type="button" variant={variant} size={size} />}
          >
            {submit}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{confirm.title}</AlertDialogTitle>
              <AlertDialogDescription>{confirm.text}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
              <Button type="submit" form={form} variant="destructive">
                {confirm.title}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Submit variant={variant} size={size}>
          {submit}
        </Submit>
      )}
      <Message state={state} />
    </form>
  )
}

type Started = { ceremony: Ceremony } | { error: string }

/** Runs a passkey ceremony: start (Server Action) → browser prompt → finish (Server Action). */
export function PasskeyForm({
  mode,
  start,
  finish,
  submit,
  variant,
  size,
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
  className?: string
  children?: React.ReactNode
}) {
  const { t } = useI18n()
  const [state, setState] = React.useState<FormState>()
  const [pending, startTransition] = React.useTransition()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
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
      // The application may be anywhere, so this is a navigation of the browser.
      if (result?.redirect) window.location.assign(result.redirect)
      else setState(result)
    })
  }

  return (
    <form onSubmit={onSubmit} className={className ?? "flex flex-col gap-4"}>
      {children}
      <Button
        type="submit"
        variant={variant}
        size={size}
        disabled={pending}
        aria-busy={pending}
      >
        {pending && <Spinner />}
        {submit}
      </Button>
      <Message state={state} />
    </form>
  )
}
