import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ActionForm } from "@/components/form"
import { Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

import { requestReset } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("reset.title") }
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
  if (!context?.mail) notFound()
  return (
    <Shell
      context={context}
      title={t("reset.title")}
      description={t("reset.hint")}
      query={{ request }}
      footer={
        <a
          href={`/sign-in${request ? `?request=${encodeURIComponent(request)}` : ""}`}
          className="font-medium text-link underline-offset-4 hover:underline"
        >
          {t("common.back")}
        </a>
      }
    >
      <ActionForm action={requestReset} submit={t("reset.submit")}>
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
