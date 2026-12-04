"use client"

import { AlertCircleIcon, MailCheckIcon } from "lucide-react"
import * as React from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"

import { CopyButton } from "@/components/auth/copy-button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { useI18n } from "@/lib/i18n/client"
import type { FormState } from "@/lib/types"
import { cn } from "@/lib/utils"

/** A Server Action as `useActionState` calls it (bind ids first). */
export type Action = (
  state: FormState,
  formData: FormData
) => Promise<FormState>

type ButtonProps = React.ComponentProps<typeof Button>

/** The submit button: disabled with a spinner while the form's action runs. */
export function SubmitButton({
  children,
  pending: busy,
  ...props
}: Omit<ButtonProps, "type"> & { pending?: boolean }) {
  const { t } = useI18n()
  const status = useFormStatus()
  const pending = busy ?? status.pending
  return (
    <Button type="submit" disabled={pending} aria-busy={pending} {...props}>
      {pending && (
        <Spinner data-icon="inline-start" aria-label={t("common.loading")} />
      )}
      {children}
    </Button>
  )
}

/** A submit button that asks first (irreversible actions). */
function ConfirmButton({
  children,
  confirm,
  form,
  ...props
}: Omit<ButtonProps, "type" | "form"> & {
  confirm: { title: string; text: string }
  form: React.RefObject<HTMLFormElement | null>
}) {
  const { t } = useI18n()
  const { pending } = useFormStatus()
  const [open, setOpen] = React.useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            disabled={pending}
            aria-busy={pending}
            {...props}
          />
        }
      >
        {pending && (
          <Spinner data-icon="inline-start" aria-label={t("common.loading")} />
        )}
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirm.title}</AlertDialogTitle>
          <AlertDialogDescription>{confirm.text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              form.current?.requestSubmit()
              setOpen(false)
            }}
          >
            {confirm.title}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** What an action returned, except "saved" (a toast): error, mail sent, one-time values. */
export function FormResult({ state }: { state: FormState }) {
  const { t } = useI18n()
  if (!state) return null
  if (state.error)
    return (
      <Alert variant="destructive" role="alert">
        <AlertCircleIcon />
        <AlertDescription>{state.error}</AlertDescription>
      </Alert>
    )
  if (state.sent)
    return (
      <Alert role="status">
        <MailCheckIcon />
        <AlertDescription>{t("common.sent")}</AlertDescription>
      </Alert>
    )
  if (state.codes)
    return (
      <Alert role="status">
        <AlertTitle className="flex items-center justify-between gap-2">
          {t("account.recovery")}
          <CopyButton
            value={state.codes.join("\n")}
            label={t("account.codesCopy")}
          />
        </AlertTitle>
        <AlertDescription className="flex flex-col gap-3">
          <span>{t("account.recoveryShown")}</span>
          <ul className="grid w-full grid-cols-1 gap-1 rounded-md border bg-muted/50 p-3 font-mono text-xs text-foreground sm:grid-cols-2">
            {state.codes.map((code) => (
              <li key={code} className="select-all">
                {code}
              </li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
    )
  if (state.secret)
    return (
      <Alert role="status">
        <AlertDescription className="flex flex-col gap-2">
          <span>{state.secret.label}</span>
          <span className="flex w-full items-center gap-2 rounded-md border bg-muted/50 px-2 py-1.5">
            <code className="flex-1 font-mono text-xs break-all text-foreground select-all">
              {state.secret.value}
            </code>
            <CopyButton value={state.secret.value} />
          </span>
        </AlertDescription>
      </Alert>
    )
  if (state.link)
    return (
      <Alert role="status">
        <AlertDescription className="flex flex-col gap-2">
          <span>{t("org.link")}</span>
          <span className="flex w-full items-center gap-2 rounded-md border bg-muted/50 px-2 py-1.5">
            <code className="flex-1 font-mono text-xs break-all text-foreground select-all">
              {state.link}
            </code>
            <CopyButton value={state.link} />
          </span>
        </AlertDescription>
      </Alert>
    )
  return null
}

/**
 * A form with a Server Action; works without JavaScript (except the confirmation). Errors and
 * one-time results show in the form, "saved" as a toast. With `title` it is a settings card:
 * header, fields, footer with a hint on the left and the button on the right.
 */
export function ActionForm({
  action,
  submit,
  variant,
  size,
  submitClassName,
  confirm,
  className,
  children,
  title,
  description,
  headerAction,
  hint,
  danger,
}: {
  action: Action
  submit: React.ReactNode
  variant?: ButtonProps["variant"]
  size?: ButtonProps["size"]
  submitClassName?: string
  /** Asks before submitting. */
  confirm?: { title: string; text: string }
  className?: string
  children?: React.ReactNode
  /** Renders the form as a settings card. */
  title?: React.ReactNode
  description?: React.ReactNode
  headerAction?: React.ReactNode
  hint?: React.ReactNode
  danger?: boolean
}) {
  const { t } = useI18n()
  const form = React.useRef<HTMLFormElement>(null)
  const [state, run] = React.useActionState(
    async (previous: FormState, formData: FormData) => {
      const next = await action(previous, formData)
      if (next?.ok) toast.success(t("common.saved"))
      return next
    },
    undefined
  )
  const button = confirm ? (
    <ConfirmButton
      confirm={confirm}
      form={form}
      variant={variant}
      size={size}
      className={submitClassName}
    >
      {submit}
    </ConfirmButton>
  ) : (
    <SubmitButton variant={variant} size={size} className={submitClassName}>
      {submit}
    </SubmitButton>
  )

  if (title) {
    return (
      <form ref={form} action={run} className={className}>
        <Card className={cn(danger && "ring-destructive/40")}>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
            {headerAction && <CardAction>{headerAction}</CardAction>}
          </CardHeader>
          {(children || (state && !state.ok)) && (
            <CardContent className="flex flex-col gap-4">
              {children}
              <FormResult state={state} />
            </CardContent>
          )}
          <CardFooter
            className={cn(
              "justify-between gap-4",
              danger && "bg-destructive/5"
            )}
          >
            <p className="text-sm text-muted-foreground">{hint}</p>
            {button}
          </CardFooter>
        </Card>
      </form>
    )
  }
  return (
    <form
      ref={form}
      action={run}
      className={cn("flex flex-col gap-4", className)}
    >
      {children}
      {button}
      <FormResult state={state} />
    </form>
  )
}
