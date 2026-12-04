import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react"
import type { Metadata } from "next"

import { ActionForm } from "@/components/auth/action-form"
import { CopyButton } from "@/components/auth/copy-button"
import { TextField } from "@/components/auth/fields"
import { AuthShell, Unavailable } from "@/components/auth/shell"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Field, FieldLabel } from "@/components/ui/field"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { ApiError, getContext, setupApi } from "@/lib/api"
import { getLocale, getT } from "@/lib/i18n/server"
import { first, type SearchParams } from "@/lib/params"
import type { SsoSetup } from "@/lib/types"

import {
  addDomain,
  createScimToken,
  enableConnection,
  saveConnection,
  startTest,
  verifyDomain,
} from "./actions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("ssoSetup.title") }
}

function Value({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="flex items-center gap-2 rounded-md border bg-muted/50 px-2 py-1.5">
        <code className="flex-1 font-mono text-xs break-all select-all">
          {value}
        </code>
        <CopyButton value={value} />
      </span>
    </div>
  )
}

/** The page of an SSO setup link: the customer's IT connects its identity provider. */
export default async function SsoSetupPage({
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
  const token = first(params.token) ?? ""
  let setup: SsoSetup
  try {
    setup = await setupApi<SsoSetup>(token, "")
  } catch (error) {
    if (error instanceof ApiError && error.status < 500)
      return <Unavailable context={context} text={t("ssoSetup.expired")} />
    throw error
  }
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" })
  const connection = setup.connection
  const test = connection?.last_test
  const saml = connection?.config.protocol !== "oidc"
  return (
    <AuthShell
      context={context}
      width="2xl"
      title={t("ssoSetup.title")}
      description={t("ssoSetup.for", { organization: setup.organization })}
      bare
    >
      <div className="flex flex-col gap-6">
        <ActionForm
          action={startTest.bind(null, token)}
          title={t("ssoSetup.provider")}
          description={t("ssoSetup.providerHint")}
          submit={t("ssoSetup.test")}
          variant="outline"
          hint={
            test &&
            (test.ok
              ? t("ssoSetup.testOk", { subject: test.subject ?? "–" })
              : t("ssoSetup.testFailed", { error: test.error ?? "–" }))
          }
        >
          <Value
            label={t("ssoSetup.entityId")}
            value={setup.service.entity_id}
          />
          <Value label={t("ssoSetup.acs")} value={setup.service.acs_url} />
          <Value
            label={t("ssoSetup.redirectUri")}
            value={setup.service.redirect_uri}
          />
        </ActionForm>

        <ActionForm
          action={saveConnection.bind(null, token)}
          title={t("ssoSetup.connection")}
          description={
            connection?.enabled
              ? t("ssoSetup.enabled")
              : t("ssoSetup.connectionHint")
          }
          submit={t("common.save")}
        >
          <TextField
            name="name"
            label={t("common.name")}
            defaultValue={connection?.name ?? setup.organization}
            required
            maxLength={64}
          />
          <Field>
            <FieldLabel htmlFor="protocol">{t("ssoSetup.protocol")}</FieldLabel>
            <NativeSelect
              id="protocol"
              name="protocol"
              defaultValue={saml ? "saml" : "oidc"}
            >
              <option value="saml">SAML 2.0</option>
              <option value="oidc">OpenID Connect</option>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="metadata">{t("ssoSetup.metadata")}</FieldLabel>
            <Textarea
              id="metadata"
              name="metadata"
              rows={4}
              className="font-mono text-xs"
              placeholder="<EntityDescriptor …>"
            />
          </Field>
          <TextField
            name="issuer"
            label={t("ssoSetup.issuer")}
            defaultValue={
              connection?.config.protocol === "oidc"
                ? connection.config.issuer
                : ""
            }
            placeholder="https://login.example.com/…"
          />
          <TextField
            name="client_id"
            label={t("ssoSetup.clientId")}
            defaultValue={
              connection?.config.protocol === "oidc"
                ? connection.config.client_id
                : ""
            }
          />
          <TextField
            name="client_secret"
            type="password"
            label={t("ssoSetup.clientSecret")}
            description={
              connection?.has_secret ? t("ssoSetup.secretKept") : undefined
            }
            autoComplete="off"
          />
          {setup.certificates.map((c) => (
            <p key={c.fingerprint} className="text-xs text-muted-foreground">
              {t("ssoSetup.certificate", {
                subject: c.subject,
                date: date.format(new Date(c.not_after)),
              })}
            </p>
          ))}
        </ActionForm>

        {connection && !connection.enabled && test?.ok && (
          <ActionForm
            action={enableConnection.bind(null, token, {
              name: connection.name,
              config: connection.config,
            })}
            title={t("ssoSetup.enable")}
            description={t("ssoSetup.enableHint")}
            submit={t("ssoSetup.enable")}
          />
        )}

        <ActionForm
          action={addDomain.bind(null, token)}
          title={t("ssoSetup.domains")}
          description={t("ssoSetup.domainsHint")}
          submit={t("ssoSetup.addDomain")}
          variant="outline"
        >
          {setup.domains.map((d) => (
            <div
              key={d.domain}
              className="flex flex-col gap-2 rounded-lg border p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{d.domain}</span>
                {d.verified_at ? (
                  <Badge variant="secondary">
                    <CircleCheckIcon data-icon="inline-start" />
                    {t("ssoSetup.verified")}
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    <TriangleAlertIcon data-icon="inline-start" />
                    {t("ssoSetup.unverified")}
                  </Badge>
                )}
              </div>
              {!d.verified_at && (
                <>
                  <Value
                    label={t("ssoSetup.recordName")}
                    value={d.record_name}
                  />
                  <Value
                    label={t("ssoSetup.recordValue")}
                    value={d.record_value}
                  />
                </>
              )}
            </div>
          ))}
          <TextField
            name="domain"
            label={t("ssoSetup.domain")}
            placeholder="example.com"
            required
          />
        </ActionForm>
        {setup.domains
          .filter((d) => !d.verified_at)
          .map((d) => (
            <ActionForm
              key={d.domain}
              action={verifyDomain.bind(null, token, d.domain)}
              submit={t("ssoSetup.verify", { domain: d.domain })}
              variant="outline"
              submitClassName="w-full"
            />
          ))}

        <ActionForm
          action={createScimToken.bind(null, token)}
          title={t("ssoSetup.scim")}
          description={t("ssoSetup.scimHint")}
          submit={t("ssoSetup.scimCreate")}
          variant="outline"
        >
          {setup.scim_url && (
            <Value label={t("ssoSetup.scimUrl")} value={setup.scim_url} />
          )}
          <TextField
            name="name"
            label={t("common.name")}
            placeholder="Entra ID"
            required
            maxLength={64}
          />
        </ActionForm>
        {connection?.enforcement === "sso_only" && (
          <Alert role="status">
            <AlertDescription>{t("ssoSetup.enforced")}</AlertDescription>
          </Alert>
        )}
      </div>
    </AuthShell>
  )
}
