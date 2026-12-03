import type { Metadata } from "next"

import {
  acceptInvitation,
  joinFinish,
  joinStart,
  joinWithPassword,
} from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { TextField, UsernameField } from "@/components/auth/fields"
import { PasskeyForm } from "@/components/auth/passkey-form"
import { AuthShell, Or, Unavailable } from "@/components/auth/shell"
import { buttonVariants } from "@/components/ui/button"
import { api, getContext, normalize } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, type SearchParams } from "@/lib/params"
import type { Invitation } from "@/lib/types"
import { cn } from "@/lib/utils"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("join.title") }
}

/** An invitation: create the account (passkey or password), or accept it with the account. */
export default async function InvitationPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [params, t] = await Promise.all([searchParams, getT()])
  const token = first(params.token) ?? ""
  const invitation = token
    ? await api<Invitation>(
        `/invitation?token=${encodeURIComponent(token)}`
      ).catch(() => null)
    : null
  const context = normalize(invitation?.context)
  if (!invitation || !context)
    return (
      <Unavailable
        context={await getContext()}
        title={t("join.title")}
        text={t("join.invalid")}
      />
    )
  const title = invitation.organization
    ? t("join.organization", { organization: invitation.organization })
    : t("join.title")
  const forEmail = t("join.hint", { email: invitation.email })

  if (invitation.exists) {
    return (
      <AuthShell
        context={context}
        title={title}
        description={forEmail}
        query={{ token }}
      >
        {invitation.signed_in ? (
          <ActionForm
            action={acceptInvitation}
            submit={t("join.accept")}
            size="lg"
            submitClassName="w-full"
          >
            <input type="hidden" name="token" value={token} />
          </ActionForm>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {t("join.signInFirst")}
            </p>
            <a
              href={`/sign-in?invitation=${encodeURIComponent(token)}`}
              className={cn(buttonVariants({ size: "lg" }), "w-full")}
            >
              {t("signIn.submit")}
            </a>
          </>
        )}
      </AuthShell>
    )
  }

  return (
    <AuthShell
      context={context}
      title={title}
      description={
        invitation.client
          ? `${t("join.for", { client: invitation.client })} ${forEmail}`
          : forEmail
      }
      query={{ token }}
    >
      <PasskeyForm
        mode="create"
        start={joinStart}
        finish={joinFinish}
        submit={t("join.passkey")}
        size="lg"
        submitClassName="w-full"
      >
        <input type="hidden" name="token" value={token} />
        <TextField
          id="passkey-name"
          name="name"
          label={t("common.name")}
          autoComplete="name"
          maxLength={100}
          required
        />
      </PasskeyForm>
      {context.passwords && (
        <>
          <Or />
          <ActionForm
            action={joinWithPassword}
            submit={t("join.password")}
            variant="outline"
            size="lg"
            submitClassName="w-full"
          >
            <input type="hidden" name="token" value={token} />
            <TextField
              id="password-name"
              name="name"
              label={t("common.name")}
              autoComplete="name"
              maxLength={100}
              required
            />
            <UsernameField email={invitation.email} />
            <TextField
              name="password"
              type="password"
              label={t("common.password")}
              description={t("password.hint")}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </ActionForm>
        </>
      )}
    </AuthShell>
  )
}
