import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ActionForm } from "@/components/form"
import { Section } from "@/components/section"
import { Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { ApiError, getContext, load } from "@/lib/api"
import { getLocale, getT } from "@/lib/i18n/server"
import type { ManagedOrganization } from "@/lib/types"

import {
  inviteMember,
  removeMember,
  setMemberRoles,
  withdrawMember,
} from "../../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("org.manage") }
}

type Role = ManagedOrganization["roles"][number]

async function Roles({
  roles,
  chosen,
  id,
}: {
  roles: Role[]
  chosen: string[]
  id: string
}) {
  const t = await getT()
  return (
    <FieldSet className="w-full">
      <FieldLegend variant="label">{t("org.roles")}</FieldLegend>
      {roles.map((role) => (
        <Field key={role.id} orientation="horizontal">
          <Checkbox
            id={`role-${id}-${role.id}`}
            name="roles"
            value={role.id}
            defaultChecked={chosen.includes(role.id)}
          />
          <FieldLabel htmlFor={`role-${id}-${role.id}`}>
            {role.name}
            {role.description && (
              <span className="font-normal text-muted-foreground">
                {role.description}
              </span>
            )}
          </FieldLabel>
        </Field>
      ))}
    </FieldSet>
  )
}

/** Members, roles and invitations, for members who manage the organization. */
export default async function ManagePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const [{ id }, query, context, t, locale] = await Promise.all([
    params,
    searchParams,
    getContext(),
    getT(),
    getLocale(),
  ])
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1)
  const search = new URLSearchParams({ q: query.q ?? "", page: String(page) })
  let org: ManagedOrganization
  try {
    org = await load<ManagedOrganization>(
      `/organizations/${encodeURIComponent(id)}?${search}`
    )
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) notFound()
    throw error
  }
  const pages = Math.max(1, Math.ceil(org.total / org.page_size))
  const href = (n: number) => {
    const next = new URLSearchParams({ page: String(n) })
    if (query.q) next.set("q", query.q)
    return `?${next}`
  }
  const names = (ids: string[]) =>
    ids
      .map((r) => org.roles.find((x) => x.id === r)?.name)
      .filter(Boolean)
      .join(", ") || "–"
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" })
  return (
    <Shell
      context={context}
      title={org.name}
      description={
        <a href="/account" className="underline underline-offset-4">
          {t("account.title")}
        </a>
      }
      query={query}
      wide
    >
      <Section
        title={t("org.invite")}
        hint={t(org.mail ? "org.inviteHint" : "org.inviteLinkHint")}
      >
        <ActionForm
          action={inviteMember.bind(null, org.id)}
          className="flex flex-col items-start gap-4"
          submit={t("org.invite")}
        >
          <TextField
            name="email"
            type="email"
            label={t("common.email")}
            required
          />
          <Roles roles={org.roles} chosen={[]} id="invite" />
        </ActionForm>
      </Section>
      {org.invitations.length > 0 && (
        <Section title={t("org.invitations")}>
          <ul className="flex flex-col divide-y rounded-lg border">
            {org.invitations.map((i) => (
              <li
                key={i.email}
                className="flex items-center justify-between gap-3 p-3 text-sm"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{i.email}</span>
                  <span className="text-muted-foreground">
                    {`${names(i.roles)} · ${t("org.until", {
                      date: date.format(new Date(i.expires_at)),
                    })}`}
                  </span>
                </span>
                <ActionForm
                  action={withdrawMember.bind(null, org.id, i.email)}
                  submit={t("org.withdraw")}
                  variant="ghost"
                  size="sm"
                />
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title={t("org.members", { count: org.total })}>
        {(pages > 1 || query.q) && (
          <form role="search">
            <TextField
              name="q"
              type="search"
              label={t("org.search")}
              defaultValue={query.q ?? ""}
            />
          </form>
        )}
        <ul className="flex flex-col divide-y rounded-lg border">
          {org.members.map((m) => (
            <li key={m.user_id} className="p-3 text-sm">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-x-3">
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="truncate">{m.display_name}</span>
                      {m.user_id === org.me && (
                        <Badge variant="secondary">{t("org.you")}</Badge>
                      )}
                    </span>
                    <span className="truncate text-muted-foreground">
                      {m.email}
                    </span>
                  </span>
                  <span className="text-muted-foreground">
                    {names(m.roles)}
                  </span>
                </summary>
                <div className="mt-4 flex flex-col gap-4">
                  <ActionForm
                    action={setMemberRoles.bind(null, org.id, m.user_id)}
                    className="flex flex-col items-start gap-4"
                    submit={t("common.save")}
                    variant="outline"
                    size="sm"
                  >
                    <Roles roles={org.roles} chosen={m.roles} id={m.user_id} />
                  </ActionForm>
                  <ActionForm
                    action={removeMember.bind(null, org.id, m.user_id)}
                    className="flex flex-col items-start gap-4"
                    submit={t("org.remove")}
                    confirm={{
                      title: t("org.remove"),
                      text: t("org.removeConfirm", { name: m.display_name }),
                    }}
                    variant="ghost"
                    size="sm"
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <nav
            aria-label={t("org.pages")}
            className="flex items-center justify-between gap-3 text-sm"
          >
            {page > 1 ? (
              <a href={href(page - 1)} className="underline underline-offset-4">
                {t("org.previous")}
              </a>
            ) : (
              <span />
            )}
            <span className="text-muted-foreground">
              {t("org.page", { page, pages })}
            </span>
            {page < pages ? (
              <a href={href(page + 1)} className="underline underline-offset-4">
                {t("org.next")}
              </a>
            ) : (
              <span />
            )}
          </nav>
        )}
      </Section>
    </Shell>
  )
}
