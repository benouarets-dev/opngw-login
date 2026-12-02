import type { Metadata } from "next"

import { Shell } from "@/components/shell"
import { getContext } from "@/lib/api"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("signedOut.title") }
}

export default async function SignedOutPage() {
  const [context, t] = await Promise.all([getContext(), getT()])
  return (
    <Shell
      context={context}
      title={t("signedOut.title")}
      footer={
        <a
          href="/sign-in"
          className="font-medium text-link underline-offset-4 hover:underline"
        >
          {t("signedOut.again")}
        </a>
      }
    />
  )
}
