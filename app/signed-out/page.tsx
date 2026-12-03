import type { Metadata } from "next"

import { AuthShell, TextLink, Unavailable } from "@/components/auth/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signedOut.title") }
}

export default async function SignedOutPage() {
  const [context, t] = await Promise.all([getContext(), getT()])
  if (!context) return <Unavailable />
  return (
    <AuthShell
      context={context}
      title={t("signedOut.title")}
      links={<TextLink href="/sign-in">{t("signedOut.again")}</TextLink>}
    />
  )
}
