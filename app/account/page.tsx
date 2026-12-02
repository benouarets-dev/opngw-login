import {
  AlertTriangleIcon,
  Building2Icon,
  CheckCircle2Icon,
  DownloadIcon,
  KeyRoundIcon,
  LockIcon,
  LogOutIcon,
  MailIcon,
  MonitorIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  TicketIcon,
} from "lucide-react"
import type { Metadata } from "next"

import { AccountPortal, SettingCard } from "@/components/account-portal"
import { ActionForm, PasskeyForm } from "@/components/form"
import { BrandHeaderMark, Shell } from "@/components/shell"
import { TextField } from "@/components/text-field"
import { Badge } from "@/components/ui/badge"
import { getContext, load } from "@/lib/api"
import { getLocale, getT } from "@/lib/i18n/server"
import type { Me, OwnOrganization } from "@/lib/types"

import {
  addPasskeyFinish,
  addPasskeyStart,
  changeEmail,
  endSession,
  eraseAccount,
  finishTotp,
  leaveOrganization,
  newRecoveryCodes,
  removePasskey,
  removeTotp,
  setPassword,
  signOut,
  startTotp,
  updateProfile,
} from "../actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("account.title") }
}

function initialsOf(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2)
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return email.slice(0, 2).toUpperCase()
}

function SessionIcon({ method }: { method: Me["sessions"][number]["method"] }) {
  if (method === "passkey")
    return (
      <KeyRoundIcon
        className="size-4 text-muted-foreground"
        aria-hidden="true"
      />
    )
  if (method === "password" || method === "password_totp")
    return (
      <LockIcon className="size-4 text-muted-foreground" aria-hidden="true" />
    )
  return (
    <MonitorIcon className="size-4 text-muted-foreground" aria-hidden="true" />
  )
}

/** Clerk-style Account portal: profile, security credentials, sessions, and data. */
export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>
}) {
  const [context, t, locale, { request }] = await Promise.all([
    getContext(),
    getT(),
    getLocale(),
    searchParams,
  ])
  if (!context)
    return (
      <Shell context={null} title={t("error.title")}>
        <p className="text-sm text-muted-foreground">{t("error.host")}</p>
      </Shell>
    )
  const [me, organizations] = await Promise.all([
    load<Me>("/me"),
    load<OwnOrganization[]>("/me/organizations"),
  ])
  const time = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  })
  const displayName = me.user.display_name || me.user.email
  const initials = initialsOf(me.user.display_name, me.user.email)
  const signInHref = request
    ? `/sign-in?request=${encodeURIComponent(request)}`
    : "/sign-in"

  const banner = me.mfa ? (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/[0.06] px-4 py-3 text-sm"
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlertIcon
          className="mt-0.5 size-4 shrink-0 text-link"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-foreground">
          {t(me.mfa === "enroll" ? "account.mfaSetup" : "account.mfaSignIn")}
        </p>
      </div>
      <a
        href={signInHref}
        className="shrink-0 text-xs font-medium text-link underline-offset-4 hover:underline"
      >
        {t("signIn.title")}
      </a>
    </div>
  ) : !me.recent ? (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/45 px-4 py-3 text-sm dark:border-white/[0.08]">
      <div className="flex items-start gap-2.5">
        <ShieldAlertIcon
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("account.again")}
        </p>
      </div>
      <a
        href="/sign-in"
        className="shrink-0 text-xs font-medium text-link underline-offset-4 hover:underline"
      >
        {t("signIn.title")}
      </a>
    </div>
  ) : undefined

  const profileContent = (
    <>
      <SettingCard
        title={displayName}
        description={me.user.email}
        icon={
          <span className="inline-flex size-full items-center justify-center rounded-lg bg-primary/15 text-xs font-semibold text-link">
            {initials}
          </span>
        }
        drawer={{
          triggerLabel: t("account.editProfile"),
          icon: "edit",
          closeLabel: t("common.cancel"),
          content: (
            <ActionForm
              action={updateProfile}
              className="flex flex-col items-start gap-3"
              submit={t("common.save")}
              size="sm"
            >
              <TextField
                name="display_name"
                label={t("common.name")}
                autoComplete="name"
                maxLength={100}
                defaultValue={me.user.display_name}
                required
              />
            </ActionForm>
          ),
        }}
      />

      <SettingCard
        title={t("account.email")}
        description={me.user.email}
        icon={<MailIcon className="size-4" />}
        status={
          me.user.email_verified ? (
            <Badge
              variant="secondary"
              className="gap-1 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2Icon className="size-3" aria-hidden="true" />
              {t("account.verified")}
            </Badge>
          ) : undefined
        }
        drawer={
          me.mail
            ? {
                triggerLabel: t("account.changeEmail"),
                icon: "edit",
                closeLabel: t("common.cancel"),
                content: (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {t("account.emailHint", { email: me.user.email })}
                    </p>
                    <ActionForm
                      action={changeEmail}
                      className="flex flex-col items-start gap-3"
                      submit={t("account.emailSubmit")}
                      size="sm"
                    >
                      <TextField
                        name="email"
                        type="email"
                        label={t("account.newEmail")}
                        placeholder={t("signIn.emailPlaceholder")}
                        autoComplete="email"
                        required
                      />
                    </ActionForm>
                  </div>
                ),
              }
            : undefined
        }
      />

      {organizations.length > 0 && (
        <SettingCard
          title={t("org.title")}
          icon={<Building2Icon className="size-4" />}
          status={
            <Badge variant="secondary" className="text-[0.6875rem]">
              {organizations.length}
            </Badge>
          }
        >
          <ul className="flex flex-col divide-y divide-border/70 rounded-xl border border-border/80 bg-card dark:divide-white/[0.07] dark:border-white/[0.08]">
            {organizations.map((o) => (
              <li
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/35"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate font-medium text-foreground">
                    {o.name}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {o.roles.map((role) => (
                      <Badge
                        key={role}
                        variant="secondary"
                        className="text-[0.6875rem]"
                      >
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {o.manages && !me.mfa && (
                    <a
                      href={`/organizations/${o.id}`}
                      className="inline-flex h-7 items-center rounded-lg border border-border/80 bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/70 dark:border-white/[0.1]"
                    >
                      {t("org.manage")}
                    </a>
                  )}
                  <ActionForm
                    action={leaveOrganization.bind(null, o.id, me.user.id)}
                    submit={t("org.leave")}
                    confirm={{
                      title: t("org.leave"),
                      text: t("org.leaveConfirm", { name: o.name }),
                    }}
                    variant="ghost"
                    size="sm"
                  />
                </div>
              </li>
            ))}
          </ul>
        </SettingCard>
      )}
    </>
  )

  const securityContent = (
    <>
      <SettingCard
        title={t("account.passkeys")}
        description={t("account.passkeysHint")}
        icon={<KeyRoundIcon className="size-4" />}
        status={
          me.passkeys.length > 0 ? (
            <Badge variant="secondary" className="text-[0.6875rem]">
              {me.passkeys.length}
            </Badge>
          ) : undefined
        }
        drawer={{
          triggerLabel: t("account.addPasskey"),
          icon: "add",
          closeLabel: t("common.cancel"),
          defaultOpen: me.mfa === "enroll" && me.passkeys.length === 0,
          content: (
            <PasskeyForm
              mode="create"
              start={addPasskeyStart}
              finish={addPasskeyFinish}
              submit={
                <>
                  <KeyRoundIcon className="size-3.5" aria-hidden="true" />
                  {t("account.addPasskey")}
                </>
              }
              className="flex flex-col items-start gap-3"
              size="sm"
            >
              <TextField
                id="passkey-name"
                name="name"
                label={t("account.passkeyName")}
                maxLength={60}
              />
            </PasskeyForm>
          ),
        }}
      >
        {me.passkeys.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border/80 px-3.5 py-2.5 text-xs text-muted-foreground">
            {t("account.noPasskeys")}
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border/70 rounded-xl border border-border/80 bg-card dark:divide-white/[0.07] dark:border-white/[0.08]">
            {me.passkeys.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/35"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <KeyRoundIcon
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium text-foreground">
                      {p.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {p.last_used_at
                        ? t("account.lastUsed", {
                            date: time.format(new Date(p.last_used_at)),
                          })
                        : t("account.neverUsed")}
                    </span>
                  </div>
                </div>
                <ActionForm
                  action={removePasskey.bind(null, p.id)}
                  submit={t("account.remove")}
                  confirm={{
                    title: t("account.remove"),
                    text: t("account.removeConfirm"),
                  }}
                  variant="ghost"
                  size="sm"
                  className="flex flex-col [&>button]:text-xs [&>button]:text-muted-foreground [&>button]:hover:text-destructive"
                />
              </li>
            ))}
          </ul>
        )}
      </SettingCard>

      {me.passwords && (
        <SettingCard
          title={t("account.password")}
          description={t(
            me.user.has_password
              ? "account.passwordSet"
              : "account.passwordNone"
          )}
          icon={<LockIcon className="size-4" />}
          status={
            me.user.has_password ? (
              <Badge
                variant="secondary"
                className="gap-1 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2Icon className="size-3" aria-hidden="true" />
                {t("account.enabled")}
              </Badge>
            ) : (
              <Badge variant="outline">{t("account.notEnabled")}</Badge>
            )
          }
          drawer={{
            triggerLabel: t(
              me.user.has_password
                ? "account.changePassword"
                : "account.setPassword"
            ),
            icon: "edit",
            closeLabel: t("common.cancel"),
            content: (
              <ActionForm
                action={setPassword}
                className="flex flex-col items-start gap-3"
                submit={t("common.save")}
                size="sm"
              >
                <input
                  type="email"
                  name="username"
                  autoComplete="username"
                  value={me.user.email}
                  readOnly
                  hidden
                />
                <TextField
                  name="password"
                  type="password"
                  label={t("account.newPassword")}
                  hint={t("password.hint")}
                  autoComplete="new-password"
                  minLength={12}
                  required
                />
              </ActionForm>
            ),
          }}
        />
      )}

      {me.user.has_password && (
        <SettingCard
          title={t("totp.title")}
          description={t(me.user.totp ? "totp.hintOn" : "totp.hintOff")}
          icon={<SmartphoneIcon className="size-4" />}
          status={
            me.user.totp ? (
              <Badge
                variant="secondary"
                className="gap-1 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
              >
                <ShieldCheckIcon className="size-3" aria-hidden="true" />
                {t("account.enabled")}
              </Badge>
            ) : (
              <Badge variant="outline">{t("account.notEnabled")}</Badge>
            )
          }
          action={
            me.user.totp ? (
              <ActionForm
                action={removeTotp}
                className="flex flex-col [&>button]:h-8 [&>button]:px-3 [&>button]:text-xs"
                submit={t("totp.remove")}
                confirm={{
                  title: t("totp.remove"),
                  text: t("totp.removeConfirm"),
                }}
                variant="outline"
                size="sm"
              />
            ) : undefined
          }
          drawer={
            !me.user.totp
              ? {
                  triggerLabel: t("totp.start"),
                  panelTitle: t("totp.title"),
                  icon: "add",
                  closeLabel: t("common.cancel"),
                  defaultOpen: me.mfa === "enroll",
                  content: (
                    <div className="flex flex-col gap-4">
                      <ActionForm
                        action={startTotp}
                        className="flex flex-col items-start gap-3"
                        submit={t("totp.start")}
                        variant="outline"
                        size="sm"
                      />
                      <ActionForm
                        action={finishTotp}
                        className="flex flex-col items-start gap-3"
                        submit={t("totp.finish")}
                        size="sm"
                      >
                        <TextField
                          name="code"
                          label={t("code.label")}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={10}
                          required
                        />
                      </ActionForm>
                    </div>
                  ),
                }
              : undefined
          }
        />
      )}

      <SettingCard
        title={t("account.recovery")}
        description={t("account.recoveryHint", { count: me.recovery_codes })}
        icon={<TicketIcon className="size-4" />}
        status={
          <Badge
            variant={me.recovery_codes > 0 ? "secondary" : "outline"}
            className="text-[0.6875rem]"
          >
            {me.recovery_codes}
          </Badge>
        }
      >
        <ActionForm
          action={newRecoveryCodes}
          className="flex flex-col items-start gap-3 [&>button]:h-8 [&>button]:px-3 [&>button]:text-xs"
          submit={t("account.recoveryNew")}
          variant="outline"
          size="sm"
        />
      </SettingCard>

      <SettingCard
        title={t("account.sessions")}
        icon={<MonitorIcon className="size-4" />}
        status={
          <Badge variant="secondary" className="text-[0.6875rem]">
            {me.sessions.length}
          </Badge>
        }
      >
        <ul className="flex flex-col divide-y divide-border/70 rounded-xl border border-border/80 bg-card dark:divide-white/[0.07] dark:border-white/[0.08]">
          {me.sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/35"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <SessionIcon method={s.method} />
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                    <span>{t(`account.method.${s.method}`)}</span>
                    {s.current && (
                      <Badge
                        variant="secondary"
                        className="bg-primary/12 text-[0.6875rem] text-link"
                      >
                        {t("account.current")}
                      </Badge>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {time.format(new Date(s.last_seen_at))}
                  </span>
                </div>
              </div>
              {s.current ? (
                <ActionForm
                  action={signOut}
                  submit={t("account.endSession")}
                  variant="ghost"
                  size="sm"
                  className="flex flex-col [&>button]:text-xs [&>button]:text-muted-foreground [&>button]:hover:text-destructive"
                />
              ) : (
                <ActionForm
                  action={endSession.bind(null, s.id)}
                  submit={t("account.endSession")}
                  variant="ghost"
                  size="sm"
                  className="flex flex-col [&>button]:text-xs [&>button]:text-muted-foreground [&>button]:hover:text-destructive"
                />
              )}
            </li>
          ))}
        </ul>
      </SettingCard>
    </>
  )

  const dataContent = (
    <>
      <SettingCard
        title={t("account.data")}
        description={t("account.dataHint")}
        icon={<DownloadIcon className="size-4" />}
        action={
          <a
            href="/account/export"
            download
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-border/90 bg-card px-3 text-xs font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-muted/70 dark:border-white/[0.12] dark:bg-white/[0.03] dark:hover:bg-white/[0.07]"
          >
            <DownloadIcon className="size-3.5" aria-hidden="true" />
            {t("account.export")}
          </a>
        }
      />

      <SettingCard
        title={t("account.dangerZone")}
        description={t("account.eraseConfirm")}
        icon={<AlertTriangleIcon className="size-4" />}
        tone="danger"
        drawer={{
          triggerLabel: t("account.erase"),
          icon: "danger",
          variant: "destructive",
          closeLabel: t("common.cancel"),
          content: (
            <ActionForm
              action={eraseAccount}
              className="flex flex-col items-start gap-3"
              submit={t("account.erase")}
              confirm={{
                title: t("account.erase"),
                text: t("account.eraseConfirm"),
              }}
              variant="destructive"
              size="sm"
            >
              <TextField
                id="erase-email"
                name="email"
                type="email"
                label={t("account.eraseEmail")}
                placeholder={me.user.email}
                autoComplete="off"
                required
              />
            </ActionForm>
          ),
        }}
      />
    </>
  )

  return (
    <Shell context={context} query={{ request }} wide unstyledCard>
      <AccountPortal
        header={
          <div className="flex flex-col gap-3">
            <BrandHeaderMark context={context} />
            <div>
              <h1 className="text-lg leading-tight font-semibold tracking-[-0.02em] text-foreground">
                {t("account.title")}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {t("account.subtitle")}
              </p>
            </div>
          </div>
        }
        user={{ displayName, email: me.user.email, initials }}
        signOutSlot={
          <ActionForm
            action={signOut}
            className="flex flex-col [&>button]:h-8 [&>button]:w-full [&>button]:justify-start [&>button]:gap-2 [&>button]:rounded-lg [&>button]:px-2.5 [&>button]:text-xs [&>button]:font-medium [&>button]:text-destructive [&>button]:hover:bg-destructive/10"
            variant="ghost"
            size="sm"
            submit={
              <>
                <LogOutIcon className="size-3.5" aria-hidden="true" />
                {t("account.endSession")}
              </>
            }
          />
        }
        banner={banner}
        defaultTab={me.mfa === "enroll" ? "security" : "profile"}
        tabs={[
          {
            id: "profile",
            label: t("account.profile"),
            heading: t("account.profileHeading"),
            content: profileContent,
          },
          {
            id: "security",
            label: t("account.security"),
            heading: t("account.securityHeading"),
            badge: me.passkeys.length + (me.user.totp ? 1 : 0),
            content: securityContent,
          },
          {
            id: "data",
            label: t("account.dataTab"),
            heading: t("account.dataTab"),
            content: dataContent,
          },
        ]}
      />
    </Shell>
  )
}
