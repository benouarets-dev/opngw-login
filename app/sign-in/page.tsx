import { ChevronDownIcon, KeyRoundIcon } from "lucide-react"
import type { Metadata } from "next"

import { ActionForm, PasskeyForm } from "@/components/form"
import { PasswordSignIn } from "@/components/password-sign-in"
import { ProviderButtons } from "@/components/provider-buttons"
import { Or, Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { getContext } from "@/lib/api"
import { getLocale, getT } from "@/lib/i18n/server"

import { passkeyFinish, passkeyStart, signInWithCode } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signIn.title") }
}

/** Sign-in with a passkey, a password or a recovery code. */
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{
    request?: string
    done?: string
    invitation?: string
    federation?: string
  }>
}) {
  const [{ request, done, invitation, federation }, context, t, locale] =
    await Promise.all([searchParams, getContext(), getT(), getLocale()])
  if (!context)
    return (
      <Shell context={null} title={t("error.title")}>
        <p className="text-sm text-muted-foreground">{t("error.host")}</p>
      </Shell>
    )
  const suffix = request ? `?request=${encodeURIComponent(request)}` : ""
  const texts = context.branding.texts?.[locale]
  const target = context.client ?? context.branding.title ?? context.realm
  const forgot = context.mail && (
    <a
      href={`/forgot${suffix}`}
      className="text-xs font-medium text-link underline-offset-4 hover:underline"
    >
      {t("signIn.forgot")}
    </a>
  )
  const methods = (
    <div className="flex flex-col gap-2.5">
      <ProviderButtons
        providers={context.providers}
        request={request}
        invitation={invitation}
      />
      <PasskeyForm
        mode="get"
        start={passkeyStart}
        finish={passkeyFinish}
        variant={context.passwords ? "outline" : "default"}
        className="flex flex-col gap-3 [&>button]:h-10 [&>button]:justify-start [&>button]:gap-3 [&>button]:px-4 [&>button]:font-medium"
        submit={
          <>
            <KeyRoundIcon
              aria-hidden="true"
              className={
                context.passwords
                  ? "size-4 shrink-0 text-muted-foreground"
                  : "size-4 shrink-0"
              }
            />
            <span className="min-w-0 truncate">{t("signIn.passkey")}</span>
          </>
        }
      >
        <input type="hidden" name="request" value={request ?? ""} />
        <input type="hidden" name="invitation" value={invitation ?? ""} />
        {!context.passwords && (
          <Field orientation="horizontal">
            <Checkbox id="remember-passkey" name="remember" />
            <FieldLabel
              htmlFor="remember-passkey"
              className="text-[0.8125rem] font-normal text-muted-foreground"
            >
              {t("signIn.remember")}
            </FieldLabel>
          </Field>
        )}
      </PasskeyForm>
    </div>
  )
  return (
    <Shell
      context={context}
      title={texts?.heading ?? t("signIn.title")}
      description={
        texts?.text ??
        (target ? t("signIn.for", { client: target }) : undefined)
      }
      query={{ request, invitation, federation }}
      footer={
        context.sign_up && (
          <>
            <span className="text-muted-foreground">
              {t("signIn.noAccount")}
            </span>
            <a
              href={`/sign-up${suffix}`}
              className="font-medium text-link underline-offset-4 hover:underline"
            >
              {t("signIn.signUp")}
            </a>
          </>
        )
      }
    >
      {federation === "failed" && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs leading-relaxed text-destructive"
        >
          {t("signIn.federationFailed")}
        </p>
      )}
      {(done === "reset" || done === "email") && (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
        >
          {t(done === "reset" ? "signIn.resetDone" : "signIn.emailDone")}
        </p>
      )}
      {context.passwords ? (
        <PasswordSignIn
          request={request}
          invitation={invitation}
          initialEmail={context.login_hint ?? ""}
          forgot={forgot}
        >
          {methods}
          <Or />
        </PasswordSignIn>
      ) : (
        methods
      )}
      {!context.passwords && forgot}
      <details className="group text-sm">
        <summary className="flex cursor-pointer list-none items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors select-none hover:text-foreground [&::-webkit-details-marker]:hidden">
          <span>{t("signIn.recovery")}</span>
          <ChevronDownIcon
            aria-hidden="true"
            className="size-3.5 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="mt-3 rounded-xl border border-border/75 bg-muted/35 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <ActionForm
            action={signInWithCode}
            submit={t("signIn.submit")}
            variant="outline"
          >
            <input type="hidden" name="request" value={request ?? ""} />
            <input type="hidden" name="invitation" value={invitation ?? ""} />
            <TextField
              id="recovery-email"
              name="email"
              type="email"
              label={t("common.email")}
              placeholder={t("signIn.emailPlaceholder")}
              autoComplete="username"
              defaultValue={context.login_hint ?? ""}
              required
            />
            <TextField
              name="code"
              label={t("signIn.recoveryCode")}
              autoComplete="one-time-code"
              placeholder="XXXX-XXXX-XXXX-XXXX"
              required
            />
          </ActionForm>
        </div>
      </details>
    </Shell>
  )
}
