import { ChevronDownIcon, MailIcon, SearchIcon, UsersIcon } from "lucide-react"
import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import {
  inviteMember,
  removeMember,
  setMemberRoles,
  withdrawMember,
} from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { TextField } from "@/components/auth/fields"
import { AuthShell, TextLink, Unavailable } from "@/components/auth/shell"
import { BrandMark } from "@/components/brand"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty"
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { ApiError, getContext, load } from "@/lib/api"
import { getLocale, getT } from "@/lib/i18n/server"
import { first, withQuery, type SearchParams } from "@/lib/params"
import type { ManagedOrganization } from "@/lib/types"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("org.manage") }
}

/** Checkboxes of the organization's roles, submitted as `roles`. */
function Roles({
  roles,
  scope,
  checked = [],
  legend,
}: {
  roles: ManagedOrganization["roles"]
  scope: string
  checked?: string[]
  legend: string
}) {
  return (
    <FieldSet className="gap-3">
      <FieldLegend variant="label">{legend}</FieldLegend>
      {roles.map((role) => {
        const id = `role-${scope}-${role.id}`
        return (
          <Field key={role.id} orientation="horizontal">
            <Checkbox
              id={id}
              name="roles"
              value={role.id}
              defaultChecked={checked.includes(role.id)}
            />
            <div className="flex flex-col gap-0.5">
              <FieldLabel htmlFor={id}>{role.name}</FieldLabel>
              {role.description && (
                <FieldDescription>{role.description}</FieldDescription>
              )}
            </div>
          </Field>
        )
      })}
    </FieldSet>
  )
}

/** Managing an organization: invite people, open invitations, members and their roles. */
export default async function OrganizationManagePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: SearchParams
}) {
  const [{ id }, query, context, t, locale] = await Promise.all([
    params,
    searchParams,
    getContext(),
    getT(),
    getLocale(),
  ])
  if (!context) return <Unavailable />
  const q = first(query.q)
  const page = Math.max(1, Math.floor(Number(first(query.page)) || 1))
  let org: ManagedOrganization
  try {
    org = await load<ManagedOrganization>(
      withQuery(`/organizations/${encodeURIComponent(id)}`, {
        q,
        page: String(page),
      })
    )
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) notFound()
    throw error
  }
  const pages = Math.max(1, Math.ceil(org.total / (org.page_size || 1)))
  const here = `/organizations/${encodeURIComponent(id)}`
  // A page beyond the end (members left, a narrower search): show the last one.
  if (page > pages) redirect(withQuery(here, { q, page: String(pages) }))
  const pageHref = (n: number) =>
    withQuery(here, { q, page: n > 1 ? String(n) : undefined })
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium" })
  const roleNames = (ids: string[]) =>
    ids
      .map((role) => org.roles.find((r) => r.id === role)?.name ?? role)
      .join(", ") || "–"

  return (
    <AuthShell
      context={context}
      width="2xl"
      bare
      query={{ q, page: page > 1 ? String(page) : undefined }}
    >
      <header className="flex items-center justify-between gap-4">
        <BrandMark context={context} />
        <TextLink
          href="/account"
          className="text-sm font-normal text-muted-foreground no-underline hover:underline"
        >
          {t("org.backToAccount")}
        </TextLink>
      </header>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">
          {org.name}
        </h1>
        <p className="text-muted-foreground">{t("org.manage")}</p>
      </div>

      <ActionForm
        action={inviteMember.bind(null, org.id)}
        title={t("org.invite")}
        description={t(org.mail ? "org.inviteHint" : "org.inviteLinkHint")}
        submit={t("org.invite")}
      >
        <TextField
          id="invite-email"
          name="email"
          type="email"
          label={t("common.email")}
          placeholder={t("signIn.emailPlaceholder")}
          autoComplete="off"
          required
        />
        {org.roles.length > 0 && (
          <Roles roles={org.roles} scope="invite" legend={t("org.roles")} />
        )}
      </ActionForm>

      {org.invitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("org.invitations")}</CardTitle>
            <CardDescription>{t("org.invitationsHint")}</CardDescription>
            <CardAction>
              <Badge variant="secondary" className="tabular-nums">
                {org.invitations.length}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ItemGroup className="divide-y rounded-lg border">
              {org.invitations.map((invitation) => (
                <Item key={invitation.email} size="sm">
                  <ItemContent className="min-w-0">
                    <ItemTitle className="w-full truncate">
                      <MailIcon className="size-4 text-muted-foreground" />
                      {invitation.email}
                    </ItemTitle>
                    <ItemDescription>
                      {roleNames(invitation.roles)} ·{" "}
                      {t("org.until", {
                        date: day.format(new Date(invitation.expires_at)),
                      })}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ActionForm
                      action={withdrawMember.bind(
                        null,
                        org.id,
                        invitation.email
                      )}
                      submit={t("org.withdraw")}
                      variant="ghost"
                      size="sm"
                      className="items-end gap-2"
                    />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("org.members", { count: org.total })}</CardTitle>
          <CardDescription>{t("org.membersHint")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {(pages > 1 || q) && (
            <form role="search" method="get" className="flex gap-2">
              <InputGroup>
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  name="q"
                  defaultValue={q ?? ""}
                  placeholder={t("org.search")}
                  aria-label={t("org.search")}
                />
              </InputGroup>
              <Button type="submit" variant="outline">
                {t("org.searchSubmit")}
              </Button>
            </form>
          )}
          {org.members.length === 0 ? (
            <Empty className="border border-dashed p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UsersIcon />
                </EmptyMedia>
                <EmptyDescription>{t("org.noMembers")}</EmptyDescription>
              </EmptyHeader>
              {q && (
                <EmptyContent>
                  <a
                    href={here}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    {t("org.clear")}
                  </a>
                </EmptyContent>
              )}
            </Empty>
          ) : (
            <div className="divide-y rounded-lg border">
              {org.members.map((member) => {
                const name = member.display_name || member.email
                return (
                  <details key={member.user_id} className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="flex items-center gap-2 truncate text-sm font-medium">
                          {name}
                          {member.user_id === org.me && (
                            <Badge variant="secondary">{t("org.you")}</Badge>
                          )}
                        </span>
                        {member.display_name && (
                          <span className="truncate text-xs text-muted-foreground">
                            {member.email}
                          </span>
                        )}
                      </div>
                      <span className="hidden max-w-48 truncate text-xs text-muted-foreground sm:inline">
                        {roleNames(member.roles)}
                      </span>
                      <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="flex flex-col gap-4 border-t bg-muted/30 p-4">
                      <p className="text-xs text-muted-foreground">
                        {t("org.since", {
                          date: day.format(new Date(member.since)),
                        })}
                      </p>
                      <ActionForm
                        action={setMemberRoles.bind(
                          null,
                          org.id,
                          member.user_id
                        )}
                        submit={t("common.save")}
                        variant="outline"
                        size="sm"
                        submitClassName="self-start"
                      >
                        <Roles
                          roles={org.roles}
                          scope={member.user_id}
                          checked={member.roles}
                          legend={t("org.roles")}
                        />
                      </ActionForm>
                      <ActionForm
                        action={removeMember.bind(null, org.id, member.user_id)}
                        submit={t("org.remove")}
                        variant="destructive"
                        size="sm"
                        submitClassName="self-start"
                        confirm={{
                          title: t("org.remove"),
                          text: t("org.removeConfirm", { name }),
                        }}
                      />
                    </div>
                  </details>
                )
              })}
            </div>
          )}
        </CardContent>
        {pages > 1 && (
          <CardFooter className="justify-between gap-2 bg-muted/30">
            <span className="text-sm text-muted-foreground tabular-nums">
              {t("org.page", { page, pages })}
            </span>
            <Pagination aria-label={t("org.pages")} className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href={pageHref(page - 1)}
                    text={t("org.previous")}
                    aria-label={t("org.previous")}
                    aria-disabled={page <= 1}
                    className={
                      page <= 1 ? "pointer-events-none opacity-50" : undefined
                    }
                  />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    href={pageHref(page + 1)}
                    text={t("org.next")}
                    aria-label={t("org.next")}
                    aria-disabled={page >= pages}
                    className={
                      page >= pages
                        ? "pointer-events-none opacity-50"
                        : undefined
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardFooter>
        )}
      </Card>
    </AuthShell>
  )
}
