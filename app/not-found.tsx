import type { Metadata } from "next"

import { AuthShell, TextLink } from "@/components/auth/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("error.title") }
}

export default async function NotFound() {
  const [context, t] = await Promise.all([getContext(), getT()])
  return (
    <AuthShell
      context={context}
      title={t("error.title")}
      links={<TextLink href="/sign-in">{t("common.back")}</TextLink>}
    >
      <p className="text-sm text-muted-foreground">{t("shell.notFound")}</p>
    </AuthShell>
  )
}
