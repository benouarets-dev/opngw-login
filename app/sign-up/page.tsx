import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ActionForm } from "@/components/form"
import { ProviderButtons } from "@/components/provider-buttons"
import { Or, Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

import { signUp } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signUp.title") }
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>
}) {
  const [{ request }, context, t] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
  ])
  if (!context?.sign_up) notFound()
  const providers = (context.providers ?? []).filter(
    (provider) => provider.sign_up
  )
  return (
    <Shell
      context={context}
      title={t("signUp.title")}
      description={t("signUp.hint")}
      query={{ request }}
      footer={
        <>
          <span className="text-muted-foreground">
            {t("signUp.hasAccount")}
          </span>
          <a
            href={`/sign-in${request ? `?request=${encodeURIComponent(request)}` : ""}`}
            className="font-medium text-link underline-offset-4 hover:underline"
          >
            {t("signIn.title")}
          </a>
        </>
      }
    >
      {providers.length > 0 && (
        <>
          <ProviderButtons providers={providers} request={request} />
          <Or />
        </>
      )}
      <ActionForm action={signUp} submit={t("signUp.submit")}>
        <input type="hidden" name="request" value={request ?? ""} />
        <TextField
          name="email"
          type="email"
          label={t("common.email")}
          placeholder={t("signIn.emailPlaceholder")}
          autoComplete="email"
          defaultValue={context.login_hint ?? ""}
          required
        />
      </ActionForm>
    </Shell>
  )
}
