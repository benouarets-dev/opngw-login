import { KeyRoundIcon } from "lucide-react"
import type { Metadata } from "next"

import { ActionForm, PasskeyForm } from "@/components/form"
import { Or, Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { api, getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import type { Invitation } from "@/lib/types"

import {
  acceptInvitation,
  joinFinish,
  joinStart,
  joinWithPassword,
} from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("join.title") }
}

/** Creates the account of an invited person. */
export default async function InvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const [{ token = "" }, t] = await Promise.all([searchParams, getT()])
  const invitation = await api<Invitation>(
    `/invitation?token=${encodeURIComponent(token)}`
  ).catch(() => null)
  if (!invitation)
    return (
      <Shell context={await getContext()} title={t("join.title")}>
        <p role="alert" className="text-sm">
          {t("join.invalid")}
        </p>
      </Shell>
    )
  const { context, client, email, organization } = invitation
  const title = organization
    ? t("join.organization", { organization })
    : t("join.title")
  if (invitation.exists)
    return (
      <Shell
        context={context}
        title={title}
        description={t("join.hint", { email })}
        query={{ token }}
      >
        {invitation.signed_in ? (
          <ActionForm action={acceptInvitation} submit={t("join.accept")}>
            <input type="hidden" name="token" value={token} />
          </ActionForm>
        ) : (
          <>
            <p className="text-sm">{t("join.signInFirst")}</p>
            <a
              href={`/sign-in?invitation=${encodeURIComponent(token)}`}
              className="text-center text-sm underline underline-offset-4"
            >
              {t("signIn.title")}
            </a>
          </>
        )}
      </Shell>
    )
  const name = (id: string) => (
    <TextField
      id={id}
      name="name"
      label={t("common.name")}
      autoComplete="name"
      maxLength={100}
      required
    />
  )
  return (
    <Shell
      context={context}
      title={title}
      description={
        <>
          {client && `${t("join.for", { client })} `}
          {t("join.hint", { email })}
        </>
      }
      query={{ token }}
    >
      <PasskeyForm
        mode="create"
        start={joinStart}
        finish={joinFinish}
        submit={
          <>
            <KeyRoundIcon data-icon="inline-start" />
            {t("join.passkey")}
          </>
        }
      >
        <input type="hidden" name="token" value={token} />
        {name("passkey-name")}
      </PasskeyForm>
      {context.passwords && (
        <>
          <Or />
          <ActionForm
            action={joinWithPassword}
            submit={t("join.password")}
            variant="outline"
          >
            <input type="hidden" name="token" value={token} />
            {name("password-name")}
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
              label={t("common.password")}
              hint={t("password.hint")}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </ActionForm>
        </>
      )}
    </Shell>
  )
}
