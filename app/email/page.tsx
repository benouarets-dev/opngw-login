import type { Metadata } from "next"

import { ActionForm } from "@/components/form"
import { Shell } from "@/components/shell"
import { api, getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

import { confirmEmail } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("email.title") }
}

/** Confirms a new address; a button, because mail scanners open links. */
export default async function EmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const [{ token = "" }, context, t] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
  ])
  const link = await api<{ email: string }>(
    `/email?token=${encodeURIComponent(token)}`
  ).catch(() => null)
  return (
    <Shell
      context={context}
      title={t("email.title")}
      description={link ? t("email.hint", { email: link.email }) : undefined}
      query={{ token }}
    >
      {link ? (
        <ActionForm action={confirmEmail} submit={t("email.submit")}>
          <input type="hidden" name="token" value={token} />
        </ActionForm>
      ) : (
        <p role="alert" className="text-sm">
          {t("email.invalid")}
        </p>
      )}
    </Shell>
  )
}
