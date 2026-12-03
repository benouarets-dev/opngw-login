import { Building2Icon, ChevronRightIcon } from "lucide-react"
import type { Metadata } from "next"

import { chooseOrganization } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { AuthShell, TextLink, Unavailable } from "@/components/auth/shell"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { getContext, load } from "@/lib/api"
import { getT } from "@/lib/i18n/server"
import { first, type SearchParams } from "@/lib/params"
import type { OwnOrganization } from "@/lib/types"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("org.choose") }
}

/** The organization a pending request of an application continues with. */
export default async function OrganizationPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [params, context, t] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
  ])
  if (!context) return <Unavailable />
  const request = first(params.request)
  const organizations = await load<OwnOrganization[]>("/me/organizations")
  return (
    <AuthShell
      context={context}
      title={t("org.choose")}
      description={
        context.client && t("signIn.for", { client: context.client })
      }
      query={{ request }}
      links={
        organizations.length === 0 && (
          <TextLink href="/account">{t("org.backToAccount")}</TextLink>
        )
      }
    >
      {organizations.length === 0 ? (
        <Empty className="border border-dashed p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Building2Icon />
            </EmptyMedia>
            <EmptyTitle>{t("org.empty")}</EmptyTitle>
            <EmptyDescription>{t("org.emptyHint")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-2">
          {organizations.map((organization) => (
            <ActionForm
              key={organization.id}
              action={chooseOrganization.bind(null, organization.id)}
              variant="outline"
              size="lg"
              submitClassName="w-full justify-start"
              className="gap-2"
              submit={
                <>
                  <Building2Icon data-icon="inline-start" />
                  <span className="min-w-0 flex-1 truncate text-left">
                    {organization.name}
                  </span>
                  <ChevronRightIcon className="text-muted-foreground" />
                </>
              }
            >
              <input type="hidden" name="request" value={request ?? ""} />
            </ActionForm>
          ))}
        </div>
      )}
    </AuthShell>
  )
}
