import type { Metadata } from "next"

import { ActionForm } from "@/components/form"
import { Shell } from "@/components/shell"
import { getContext, load } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import type { OwnOrganization } from "@/lib/types"

import { chooseOrganization } from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("org.choose") }
}

/** Chooses the organization the application is used for. */
export default async function OrganizationPage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>
}) {
  const [{ request }, context, organizations, t] = await Promise.all([
    searchParams,
    getContext(),
    load<OwnOrganization[]>("/me/organizations"),
    getT(),
  ])
  return (
    <Shell
      context={context}
      title={t("org.choose")}
      description={
        context?.client
          ? t("signIn.for", { client: context.client })
          : undefined
      }
      query={{ request }}
    >
      {organizations.map((o) => (
        <ActionForm
          key={o.id}
          action={chooseOrganization.bind(null, o.id)}
          submit={o.name}
          variant="outline"
        >
          <input type="hidden" name="request" value={request ?? ""} />
        </ActionForm>
      ))}
    </Shell>
  )
}
