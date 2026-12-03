import {
  Building2Icon,
  DownloadIcon,
  KeyRoundIcon,
  LockIcon,
  MonitorIcon,
} from "lucide-react"

import {
  addPasskeyFinish,
  addPasskeyStart,
  changeEmail,
  endSession,
  eraseAccount,
  leaveOrganization,
  newRecoveryCodes,
  removePasskey,
  removeTotp,
  setPassword,
  signOut,
  updateProfile,
} from "@/app/actions"
import { StatusBadge } from "@/components/account/status-badge"
import { TotpSetup } from "@/components/account/totp-setup"
import { ActionForm } from "@/components/auth/action-form"
import { TextField, UsernameField } from "@/components/auth/fields"
import { PasskeyForm } from "@/components/auth/passkey-form"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import type { Translate } from "@/lib/i18n"
import type { Me, OwnOrganization } from "@/lib/types"
import { cn } from "@/lib/utils"

/** What every tab needs. */
export interface TabProps {
  me: Me
  t: Translate
  date: (value: string) => string
}

/** Two letters for the avatar: first and last word of the name, else the address. */
export function initials(name: string, email: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters =
    words.length >= 2
      ? words[0][0] + words[words.length - 1][0]
      : words.length === 1
        ? words[0].slice(0, 2)
        : email.slice(0, 2)
  return letters.toUpperCase()
}

// ---------------------------------------------------------------- profile

export function ProfileTab({
  me,
  t,
  organizations,
}: TabProps & { organizations: OwnOrganization[] }) {
  const { user } = me
  const name = user.display_name || user.email
  return (
    <>
      <ActionForm
        action={updateProfile}
        title={t("account.profileHeading")}
        description={t("account.profileHint")}
        headerAction={
          <Avatar size="lg">
            <AvatarFallback>
              {initials(user.display_name, user.email)}
            </AvatarFallback>
          </Avatar>
        }
        submit={t("common.save")}
      >
        <TextField
          name="display_name"
          label={t("common.name")}
          autoComplete="name"
          maxLength={100}
          defaultValue={user.display_name || ""}
          placeholder={name}
          required
        />
      </ActionForm>
      {me.mail ? (
        <ActionForm
          action={changeEmail}
          title={t("account.email")}
          description={user.email}
          headerAction={
            user.email_verified && (
              <StatusBadge tone="success">{t("account.verified")}</StatusBadge>
            )
          }
          hint={t("account.emailHint", { email: user.email })}
          submit={t("account.emailSubmit")}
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
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{t("account.email")}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
            {user.email_verified && (
              <CardAction>
                <StatusBadge tone="success">
                  {t("account.verified")}
                </StatusBadge>
              </CardAction>
            )}
          </CardHeader>
        </Card>
      )}
      {organizations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("org.title")}</CardTitle>
            <CardDescription>{t("account.organizationsHint")}</CardDescription>
            <CardAction>
              <Badge variant="secondary" className="tabular-nums">
                {organizations.length}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ItemGroup className="divide-y rounded-lg border">
              {organizations.map((organization) => (
                <Item key={organization.id} size="sm">
                  <ItemMedia variant="icon">
                    <Building2Icon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{organization.name}</ItemTitle>
                    {organization.roles.length > 0 && (
                      <ItemDescription className="flex flex-wrap gap-1">
                        {organization.roles.map((role) => (
                          <Badge key={role} variant="outline">
                            {role}
                          </Badge>
                        ))}
                      </ItemDescription>
                    )}
                  </ItemContent>
                  <ItemActions>
                    {organization.manages && !me.mfa && (
                      <a
                        href={`/organizations/${organization.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        {t("org.manage")}
                      </a>
                    )}
                    <ActionForm
                      action={leaveOrganization.bind(
                        null,
                        organization.id,
                        user.id
                      )}
                      submit={t("org.leave")}
                      variant="ghost"
                      size="sm"
                      confirm={{
                        title: t("org.leave"),
                        text: t("org.leaveConfirm", {
                          name: organization.name,
                        }),
                      }}
                      className="items-end gap-2"
                    />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          </CardContent>
        </Card>
      )}
    </>
  )
}

// ---------------------------------------------------------------- security

const METHOD_ICONS = {
  passkey: KeyRoundIcon,
  password: LockIcon,
  password_totp: LockIcon,
} as const

export function SecurityTab({ me, t, date }: TabProps) {
  const { user } = me
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t("account.passkeys")}</CardTitle>
          <CardDescription>{t("account.passkeysHint")}</CardDescription>
          {me.passkeys.length > 0 && (
            <CardAction>
              <Badge variant="secondary" className="tabular-nums">
                {me.passkeys.length}
              </Badge>
            </CardAction>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {me.passkeys.length === 0 ? (
            <Empty className="border border-dashed p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <KeyRoundIcon />
                </EmptyMedia>
                <EmptyDescription>{t("account.noPasskeys")}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ItemGroup className="divide-y rounded-lg border">
              {me.passkeys.map((passkey) => (
                <Item key={passkey.id} size="sm">
                  <ItemMedia variant="icon">
                    <KeyRoundIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>
                      {passkey.name || t("account.passkeys")}
                    </ItemTitle>
                    <ItemDescription>
                      {passkey.last_used_at
                        ? t("account.lastUsed", {
                            date: date(passkey.last_used_at),
                          })
                        : t("account.neverUsed")}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ActionForm
                      action={removePasskey.bind(null, passkey.id)}
                      submit={t("account.remove")}
                      variant="ghost"
                      size="sm"
                      confirm={{
                        title: t("account.remove"),
                        text: t("account.removeConfirm"),
                      }}
                      className="items-end gap-2"
                    />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          )}
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3 bg-muted/30">
          <p className="text-sm text-muted-foreground">
            {t("account.passkeyAdd")}
          </p>
          <PasskeyForm
            mode="create"
            start={addPasskeyStart}
            finish={addPasskeyFinish}
            submit={t("account.addPasskey")}
            variant={me.passkeys.length === 0 ? "default" : "outline"}
            submitClassName="self-start"
          >
            <TextField
              id="passkey-name"
              name="name"
              label={t("account.passkeyName")}
              maxLength={60}
            />
          </PasskeyForm>
        </CardFooter>
      </Card>

      {me.passwords && (
        <ActionForm
          action={setPassword}
          title={t("account.password")}
          description={t(
            user.has_password ? "account.passwordSet" : "account.passwordNone"
          )}
          headerAction={
            <StatusBadge tone={user.has_password ? "success" : "neutral"}>
              {t(user.has_password ? "account.enabled" : "account.notEnabled")}
            </StatusBadge>
          }
          hint={t("password.hint")}
          submit={t(
            user.has_password ? "account.changePassword" : "account.setPassword"
          )}
        >
          <UsernameField email={user.email} />
          <TextField
            name="password"
            type="password"
            label={t("account.newPassword")}
            autoComplete="new-password"
            minLength={12}
            required
          />
        </ActionForm>
      )}

      {user.has_password && (
        <Card>
          <CardHeader>
            <CardTitle>{t("totp.title")}</CardTitle>
            <CardDescription>
              {t(user.totp ? "totp.hintOn" : "totp.hintOff")}
            </CardDescription>
            <CardAction>
              <StatusBadge tone={user.totp ? "success" : "neutral"}>
                {t(user.totp ? "account.enabled" : "account.notEnabled")}
              </StatusBadge>
            </CardAction>
          </CardHeader>
          {user.totp ? (
            <CardFooter className="justify-end bg-muted/30">
              <ActionForm
                action={removeTotp}
                submit={t("totp.remove")}
                variant="outline"
                confirm={{
                  title: t("totp.remove"),
                  text: t("totp.removeConfirm"),
                }}
                className="items-end"
              />
            </CardFooter>
          ) : (
            <CardContent>
              <TotpSetup />
            </CardContent>
          )}
        </Card>
      )}

      <ActionForm
        action={newRecoveryCodes}
        title={t("account.recovery")}
        description={t("account.recoveryHint", { count: me.recovery_codes })}
        headerAction={
          <Badge
            variant={me.recovery_codes > 0 ? "secondary" : "outline"}
            className="tabular-nums"
          >
            {me.recovery_codes}
          </Badge>
        }
        submit={t("account.recoveryNew")}
        variant="outline"
      />

      <Card>
        <CardHeader>
          <CardTitle>{t("account.sessions")}</CardTitle>
          <CardDescription>{t("account.sessionsHint")}</CardDescription>
          <CardAction>
            <Badge variant="secondary" className="tabular-nums">
              {me.sessions.length}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ItemGroup className="divide-y rounded-lg border">
            {me.sessions.map((session) => {
              const Icon =
                METHOD_ICONS[session.method as keyof typeof METHOD_ICONS] ??
                MonitorIcon
              return (
                <Item key={session.id} size="sm">
                  <ItemMedia variant="icon">
                    <Icon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>
                      {t(`account.method.${session.method}`)}
                      {session.current && (
                        <Badge variant="secondary">
                          {t("account.current")}
                        </Badge>
                      )}
                    </ItemTitle>
                    <ItemDescription>
                      {t("account.lastSeen", {
                        date: date(session.last_seen_at),
                      })}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ActionForm
                      action={
                        session.current
                          ? signOut
                          : endSession.bind(null, session.id)
                      }
                      submit={t("account.endSession")}
                      variant="ghost"
                      size="sm"
                      className="items-end gap-2"
                    />
                  </ItemActions>
                </Item>
              )
            })}
          </ItemGroup>
        </CardContent>
      </Card>
    </>
  )
}

// ---------------------------------------------------------------- data

export function DataTab({ me, t }: TabProps) {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t("account.data")}</CardTitle>
          <CardDescription>{t("account.dataHint")}</CardDescription>
        </CardHeader>
        <CardFooter className="justify-end bg-muted/30">
          <a
            href="/account/export"
            download
            className={buttonVariants({ variant: "outline" })}
          >
            <DownloadIcon data-icon="inline-start" />
            {t("account.export")}
          </a>
        </CardFooter>
      </Card>
      <ActionForm
        action={eraseAccount}
        title={t("account.dangerZone")}
        description={t("account.eraseConfirm")}
        danger
        submit={t("account.erase")}
        variant="destructive"
        confirm={{ title: t("account.erase"), text: t("account.eraseConfirm") }}
      >
        <TextField
          id="erase-email"
          name="email"
          type="email"
          label={t("account.eraseEmail")}
          placeholder={me.user.email}
          autoComplete="off"
          required
          className={cn("max-w-sm")}
        />
      </ActionForm>
    </>
  )
}
