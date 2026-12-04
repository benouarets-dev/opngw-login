"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { ApiError, setupApi } from "@/lib/api"
import type { MessageKey } from "@/lib/i18n"
import { getT } from "@/lib/i18n/server"
import type { FormState } from "@/lib/types"

// Server Actions of the SSO setup link (enterprise SSO, opngw ADR-0109). The token comes from the
// link and is sent as `Authorization`; it never reaches a cookie.

const text = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "").trim()

async function failure(
  error: unknown,
  fallback: MessageKey
): Promise<FormState> {
  const t = await getT()
  if (error instanceof ApiError && error.status === 401)
    return { error: t("ssoSetup.expired") }
  if (error instanceof ApiError && error.status < 500 && error.message)
    return { error: error.message }
  return { error: t(fallback) }
}

/** Saves the connection (SAML metadata, or OIDC issuer, client and secret). */
export async function saveConnection(
  token: string,
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  const protocol = text(formData, "protocol") === "oidc" ? "oidc" : "saml"
  const body =
    protocol === "saml"
      ? {
          name: text(formData, "name"),
          config: { protocol },
          saml_metadata: text(formData, "metadata"),
        }
      : {
          name: text(formData, "name"),
          config: {
            protocol,
            issuer: text(formData, "issuer"),
            client_id: text(formData, "client_id"),
          },
          client_secret: text(formData, "client_secret") || undefined,
        }
  try {
    await setupApi(token, "/connection", { method: "PUT", body })
  } catch (error) {
    return failure(error, "common.failed")
  }
  revalidatePath("/sso-setup")
  return { ok: true }
}

/** Switches the connection on (after a successful test). */
export async function enableConnection(
  token: string,
  current: { name: string; config: unknown },
  _state: FormState,
  _formData: FormData
): Promise<FormState> {
  try {
    await setupApi(token, "/connection", {
      method: "PUT",
      body: { ...current, enabled: true },
    })
  } catch (error) {
    return failure(error, "common.failed")
  }
  revalidatePath("/sso-setup")
  return { ok: true }
}

/** Claims a domain. */
export async function addDomain(
  token: string,
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    await setupApi(token, "/domains", {
      method: "POST",
      body: { domain: text(formData, "domain") },
    })
  } catch (error) {
    return failure(error, "common.failed")
  }
  revalidatePath("/sso-setup")
  return { ok: true }
}

/** Looks for the TXT record of a domain. */
export async function verifyDomain(
  token: string,
  domain: string,
  _state: FormState,
  _formData: FormData
): Promise<FormState> {
  try {
    await setupApi(token, `/domains/${encodeURIComponent(domain)}/verify`, {
      method: "POST",
    })
  } catch (error) {
    return failure(error, "ssoSetup.notYet")
  }
  revalidatePath("/sso-setup")
  return { ok: true }
}

/** Starts a test sign-in in this browser. */
export async function startTest(
  token: string,
  _state: FormState,
  _formData: FormData
): Promise<FormState> {
  let link: string
  try {
    link = (
      await setupApi<{ link: string }>(token, "/test", { method: "POST" })
    ).link
  } catch (error) {
    return failure(error, "common.failed")
  }
  redirect(link)
}

/** Creates a SCIM token (shown once). */
export async function createScimToken(
  token: string,
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let created: { token: string }
  try {
    created = await setupApi(token, "/scim-tokens", {
      method: "POST",
      body: { name: text(formData, "name") },
    })
  } catch (error) {
    return failure(error, "common.failed")
  }
  revalidatePath("/sso-setup")
  return {
    secret: {
      label: (await getT())("ssoSetup.scimShown"),
      value: created.token,
    },
  }
}
