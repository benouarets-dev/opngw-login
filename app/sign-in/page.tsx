import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react"
import type { Metadata } from "next"

import {
  passkeyFinish,
  passkeyStart,
  signInWithCode,
  signInWithSso,
} from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { TextField } from "@/components/auth/fields"
import { PasskeyForm } from "@/components/auth/passkey-form"
import { PasswordSignIn } from "@/components/auth/password-sign-in"
import { ProviderButtons } from "@/components/auth/provider-buttons"
import { RecoveryDisclosure } from "@/components/auth/recovery-disclosure"
import { AuthShell, Or, TextLink, Unavailable } from "@/components/auth/shell"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { getContext } from "@/lib/api"
import { getLocale, getT } from "@/lib/i18n/server"
import { first, withQuery, type SearchParams } from "@/lib/params"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signIn.title") }
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [params, context, t, locale] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
    getLocale(),
  ])
  if (!context) return <Unavailable />
  const request = first(params.request)
  const invitation = first(params.invitation)
  const done = first(params.done)
  const texts = context.branding.texts?.[locale]
  const target = context.client ?? context.branding.title ?? context.realm
  const hidden = (
    <>
      <input type="hidden" name="request" value={request ?? ""} />
      <input type="hidden" name="invitation" value={invitation ?? ""} />
    </>
  )
  const forgot = context.mail && (
    <TextLink
      href={withQuery("/forgot", { request })}
      className="text-xs font-normal text-muted-foreground no-underline hover:text-foreground hover:underline"
    >
      {t("signIn.forgot")}
    </TextLink>
  )
  const methods = (
    <div className="flex flex-col gap-2">
      <ProviderButtons
        providers={context.providers}
        request={request}
        invitation={invitation}
      />
      <PasskeyForm
        mode="get"
        start={passkeyStart}
        finish={passkeyFinish}
        submit={t("signIn.passkey")}
        variant={context.passwords ? "outline" : "default"}
        size="lg"
        submitClassName="w-full"
        className="gap-3"
      >
        {hidden}
        {!context.passwords && (
          <Field orientation="horizontal">
            <Checkbox id="remember-passkey" name="remember" />
            <FieldLabel htmlFor="remember-passkey" className="font-normal">
              {t("signIn.remember")}
            </FieldLabel>
          </Field>
        )}
      </PasskeyForm>
    </div>
  )

  return (
    <AuthShell
      context={context}
      title={texts?.heading ?? t("signIn.title")}
      description={texts?.text ?? t("signIn.for", { client: target })}
      query={{ request, invitation, federation: first(params.federation) }}
      links={
        context.sign_up && (
          <>
            <span>{t("signIn.noAccount")}</span>
            <TextLink href={withQuery("/sign-up", { request })}>
              {t("signIn.signUp")}
            </TextLink>
          </>
        )
      }
    >
      {first(params.federation) === "failed" && (
        <Alert variant="destructive" role="alert">
          <TriangleAlertIcon />
          <AlertDescription>{t("signIn.federationFailed")}</AlertDescription>
        </Alert>
      )}
      {first(params.sso) === "failed" && (
        <Alert variant="destructive" role="alert">
          <TriangleAlertIcon />
          <AlertDescription>{t("signIn.ssoFailed")}</AlertDescription>
        </Alert>
      )}
      {first(params.sso) === "tested" && (
        <Alert role="status">
          <CircleCheckIcon className="text-success" />
          <AlertDescription>{t("signIn.ssoTested")}</AlertDescription>
        </Alert>
      )}
      {(done === "reset" || done === "email") && (
        <Alert role="status">
          <CircleCheckIcon className="text-success" />
          <AlertDescription>
            {t(done === "reset" ? "signIn.resetDone" : "signIn.emailDone")}
          </AlertDescription>
        </Alert>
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
        <>
          {methods}
          {context.sso && (
            <ActionForm
              action={signInWithSso}
              submit={t("signIn.sso")}
              variant="outline"
              submitClassName="w-full"
            >
              {hidden}
              <TextField
                id="sso-email"
                name="email"
                type="email"
                label={t("signIn.ssoEmail")}
                placeholder={t("signIn.emailPlaceholder")}
                autoComplete="username"
                defaultValue={context.login_hint ?? ""}
                required
              />
            </ActionForm>
          )}
          {forgot && <div className="text-center">{forgot}</div>}
        </>
      )}
      <RecoveryDisclosure label={t("signIn.recovery")}>
        <ActionForm
          action={signInWithCode}
          submit={t("signIn.submit")}
          variant="outline"
          submitClassName="w-full"
        >
          {hidden}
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
            id="recovery-code"
            name="code"
            label={t("signIn.recoveryCode")}
            placeholder="XXXX-XXXX-XXXX-XXXX"
            autoComplete="one-time-code"
            className="font-mono"
            required
          />
        </ActionForm>
      </RecoveryDisclosure>
    </AuthShell>
  )
}
