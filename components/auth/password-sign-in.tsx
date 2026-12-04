"use client"

import {
  AlertCircleIcon,
  ArrowRightIcon,
  Building2Icon,
  PencilIcon,
} from "lucide-react"
import * as React from "react"

import { signInWithPassword } from "@/app/actions"
import { SubmitButton } from "@/components/auth/action-form"
import { PasswordInput } from "@/components/auth/password-input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useI18n } from "@/lib/i18n/client"
import type { PasswordSignInState } from "@/lib/types"

/**
 * Email first, then the password (the server answers the first step without asking the API, so
 * it does not tell whether an account exists). The other ways to sign in (`children`) show on the
 * first step only.
 */
export function PasswordSignIn({
  request,
  invitation,
  initialEmail,
  forgot,
  children,
}: {
  request?: string
  invitation?: string
  initialEmail: string
  forgot?: React.ReactNode
  children?: React.ReactNode
}) {
  const { t } = useI18n()
  const [state, run] = React.useActionState(signInWithPassword, {
    step: "email",
    email: initialEmail,
  } satisfies PasswordSignInState)
  const hidden = (
    <>
      <input type="hidden" name="request" value={request ?? ""} />
      <input type="hidden" name="invitation" value={invitation ?? ""} />
    </>
  )
  const error = state.error && (
    <Alert variant="destructive" role="alert">
      <AlertCircleIcon />
      <AlertDescription>{state.error}</AlertDescription>
    </Alert>
  )

  if (state.step === "email") {
    return (
      <>
        {children}
        <form action={run} className="flex flex-col gap-4">
          {hidden}
          <input type="hidden" name="intent" value="email" />
          <Field>
            <FieldLabel htmlFor="email">{t("common.email")}</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t("signIn.emailPlaceholder")}
              autoComplete="username"
              defaultValue={state.email}
              autoFocus={Boolean(state.email)}
              maxLength={254}
              required
              aria-invalid={Boolean(state.error) || undefined}
            />
          </Field>
          <SubmitButton size="lg" className="w-full">
            {t("common.continue")}
            <ArrowRightIcon data-icon="inline-end" />
          </SubmitButton>
          {error}
        </form>
      </>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        action={run}
        className="flex items-center gap-2 rounded-full border bg-muted/50 py-1 pr-1 pl-3"
      >
        <input type="hidden" name="intent" value="edit" />
        <input type="hidden" name="email" value={state.email} />
        <span
          className="min-w-0 flex-1 truncate text-sm font-medium"
          title={state.email}
        >
          {state.email}
        </span>
        <Button
          type="submit"
          variant="ghost"
          size="xs"
          className="rounded-full"
        >
          <PencilIcon data-icon="inline-start" />
          {t("signIn.changeEmail")}
        </Button>
      </form>
      <form action={run} className="flex flex-col gap-4">
        {hidden}
        <input type="hidden" name="intent" value="sign-in" />
        <input
          type="email"
          name="email"
          autoComplete="username"
          value={state.email}
          readOnly
          hidden
        />
        <Field>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor="password">{t("common.password")}</FieldLabel>
            {forgot}
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            autoFocus
            required
            aria-invalid={Boolean(state.error) || undefined}
          />
        </Field>
        <Field orientation="horizontal">
          <Checkbox id="remember" name="remember" />
          <FieldLabel htmlFor="remember" className="font-normal">
            {t("signIn.remember")}
          </FieldLabel>
        </Field>
        <SubmitButton size="lg" className="w-full">
          {t("signIn.submit")}
          <ArrowRightIcon data-icon="inline-end" />
        </SubmitButton>
        {error}
      </form>
      {state.sso && (
        // The organization's provider; passwords stay as a fallback.
        <a
          href={state.sso}
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          <Building2Icon data-icon="inline-start" />
          {t("signIn.sso")}
        </a>
      )}
    </div>
  )
}
