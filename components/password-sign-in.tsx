"use client"

import { ChevronRightIcon, PencilIcon } from "lucide-react"
import { useActionState } from "react"

import { signInWithPassword } from "@/app/actions"
import { Submit } from "@/components/form"
import { TextField } from "@/components/text-field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { useI18n } from "@/lib/i18n/client"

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
  children: React.ReactNode
}) {
  const { t } = useI18n()
  const [state, action] = useActionState(signInWithPassword, {
    step: "email",
    email: initialEmail,
  })
  const passwordStep = state.step === "password"
  return (
    <div className="flex flex-col gap-5">
      {!passwordStep && children}
      {passwordStep && (
        <form
          action={action}
          className="flex min-w-0 items-center justify-between gap-2.5 rounded-full border border-border/80 bg-muted/60 py-1 pr-1.5 pl-3.5 dark:border-white/[0.1] dark:bg-white/[0.04]"
        >
          <input type="hidden" name="email" value={state.email} />
          <input type="hidden" name="intent" value="edit" />
          <p
            className="min-w-0 truncate text-[0.8125rem] font-medium text-foreground"
            title={state.email}
          >
            {state.email}
          </p>
          <Submit
            variant="ghost"
            size="xs"
            className="rounded-full text-muted-foreground hover:text-foreground"
          >
            <PencilIcon className="size-3" aria-hidden="true" />
            {t("signIn.changeEmail")}
          </Submit>
        </form>
      )}
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="request" value={request ?? ""} />
        <input type="hidden" name="invitation" value={invitation ?? ""} />
        <input
          type="hidden"
          name="intent"
          value={passwordStep ? "sign-in" : "email"}
        />
        {passwordStep ? (
          <>
            <div className="sr-only" aria-hidden="true">
              <input
                name="email"
                type="email"
                value={state.email}
                autoComplete="username"
                readOnly
                tabIndex={-1}
              />
            </div>
            <TextField
              key="password"
              name="password"
              type="password"
              label={t("common.password")}
              labelAction={forgot}
              autoComplete="current-password"
              autoFocus
              required
            />
            <Field orientation="horizontal">
              <Checkbox id="remember" name="remember" />
              <FieldLabel
                htmlFor="remember"
                className="text-[0.8125rem] font-normal text-muted-foreground"
              >
                {t("signIn.remember")}
              </FieldLabel>
            </Field>
          </>
        ) : (
          <TextField
            key="email"
            name="email"
            type="email"
            label={t("common.email")}
            placeholder={t("signIn.emailPlaceholder")}
            autoComplete="username"
            defaultValue={state.email}
            autoFocus={Boolean(state.email)}
            maxLength={254}
            required
          />
        )}
        <Submit className="h-10 w-full justify-center gap-1.5 font-medium">
          {t(passwordStep ? "signIn.submit" : "common.continue")}
          <ChevronRightIcon
            aria-hidden="true"
            className="size-4 opacity-80 transition-transform group-hover/button:translate-x-0.5"
          />
        </Submit>
        {state.error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}
      </form>
    </div>
  )
}
