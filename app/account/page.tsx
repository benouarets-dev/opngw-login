import { InfoIcon, ShieldAlertIcon } from "lucide-react"
import type { Metadata } from "next"

import { LinkTabs } from "@/components/account/link-tabs"
import {
  DataTab,
  initials,
  ProfileTab,
  SecurityTab,
} from "@/components/account/sections"
import { UserMenu } from "@/components/account/user-menu"
import { AuthShell, TextLink, Unavailable } from "@/components/auth/shell"
import { BrandMark } from "@/components/brand"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getContext, load } from "@/lib/api"
import { getLocale, getT } from "@/lib/i18n/server"
import { first, withQuery, type SearchParams } from "@/lib/params"
import type { Me, OwnOrganization } from "@/lib/types"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("account.title") }
}

const TABS = ["profile", "security", "data"] as const
type Tab = (typeof TABS)[number]

/** The account portal: profile, ways to sign in and sessions, data; the tab is in the URL. */
export default async function AccountPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [params, context, t, locale] = await Promise.all([
    searchParams,
    getContext(),
    getT(),
    getLocale(),
  ])
  if (!context) return <Unavailable />
  const [me, organizations] = await Promise.all([
    load<Me>("/me"),
    load<OwnOrganization[]>("/me/organizations"),
  ])
  const request = first(params.request)
  const asked = first(params.tab)
  const preset: Tab = me.mfa === "enroll" ? "security" : "profile"
  const tab: Tab = TABS.includes(asked as Tab) ? (asked as Tab) : preset
  const format = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  })
  const date = (value: string) => format.format(new Date(value))
  const name = me.user.display_name || me.user.email
  const props = { me, t, date }

  return (
    <AuthShell context={context} width="4xl" bare query={{ request, tab }}>
      <header className="flex items-center justify-between gap-4">
        <BrandMark context={context} />
        <UserMenu
          name={name}
          email={me.user.email}
          initials={initials(me.user.display_name, me.user.email)}
        />
      </header>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          {t("account.title")}
        </h1>
        <p className="text-muted-foreground">{t("account.subtitle")}</p>
      </div>
      {me.mfa ? (
        <Alert role="status" className="border-primary/30 bg-primary/5">
          <ShieldAlertIcon />
          <AlertDescription className="text-foreground">
            <span>
              {t(
                me.mfa === "enroll" ? "account.mfaSetup" : "account.mfaSignIn"
              )}
            </span>
            {me.mfa === "sign_in" && (
              <TextLink href={withQuery("/sign-in", { request })}>
                {t("signIn.submit")}
              </TextLink>
            )}
          </AlertDescription>
        </Alert>
      ) : (
        !me.recent && (
          <Alert role="status">
            <InfoIcon />
            <AlertDescription>
              <span>{t("account.again")}</span>
              <TextLink href="/sign-in">{t("signIn.submit")}</TextLink>
            </AlertDescription>
          </Alert>
        )
      )}
      <LinkTabs
        value={tab}
        label={t("account.sections")}
        tabs={[
          { value: "profile", label: t("account.profile") },
          {
            value: "security",
            label: t("account.security"),
            badge: me.passkeys.length + (me.user.totp ? 1 : 0),
          },
          { value: "data", label: t("account.dataTab") },
        ].map((item) => ({
          ...item,
          href: withQuery("/account", {
            request,
            tab: item.value === preset ? undefined : item.value,
          }),
        }))}
      />
      <div className="flex flex-col gap-6">
        {tab === "profile" && (
          <ProfileTab {...props} organizations={organizations} />
        )}
        {tab === "security" && <SecurityTab {...props} />}
        {tab === "data" && <DataTab {...props} />}
      </div>
    </AuthShell>
  )
}
