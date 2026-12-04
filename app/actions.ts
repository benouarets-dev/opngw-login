"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { ApiError, api, apiWithSession } from "@/lib/api"
import type { MessageKey } from "@/lib/i18n"
import { getT } from "@/lib/i18n/server"
import { renderSVG } from "uqr"

import type { Ceremony, FormState, PasswordSignInState } from "@/lib/types"

type Done = { redirect: string }
type Next = Done | { second_step: string }
type Started = { ceremony: Ceremony } | { error: string }

const text = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "").trim()
/** Passwords are taken as they are. */
const raw = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "")
/** After a sign-in for an invitation people return to it. */
const after = (target: string, formData: FormData) => {
  const invitation = text(formData, "invitation")
  return invitation && target === "/account"
    ? `/invitation?token=${encodeURIComponent(invitation)}`
    : target
}
const requestId = (formData: FormData) => text(formData, "request") || null

/** Message for an error: a code with a text of its own, else `fallback`. */
async function message(
  error: unknown,
  fallback: MessageKey
): Promise<{ error: string }> {
  const t = await getT()
  const codes: Record<string, MessageKey> = {
    too_short: "password.too_short",
    too_long: "password.too_long",
    too_common: "password.too_common",
    sign_in_again: "account.again",
    mfa_required: "account.mfaSignIn",
    last_method: "account.lastMethod",
    last_manager: "org.lastManager",
    wrong_email: "account.eraseWrong",
    rejected: "org.lastManager",
    too_many: "org.tooMany",
    conflict: "join.exists",
    wrong_code: "code.wrong",
    start_again: "code.again",
    sso_required: "signIn.ssoRequired",
  }
  const key = error instanceof ApiError ? codes[error.code] : undefined
  return { error: t(key ?? fallback) }
}

// ---------------------------------------------------------------- signing in

export async function signInWithProvider(
  provider: string,
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let result: Done
  try {
    result = await apiWithSession<Done>("/federation/start", {
      provider,
      request: requestId(formData),
      invitation: text(formData, "invitation") || null,
    })
  } catch {
    return { error: (await getT())("signIn.federationFailed") }
  }
  redirect(result.redirect)
}

export async function signInWithPassword(
  _state: PasswordSignInState,
  formData: FormData
): Promise<PasswordSignInState> {
  const email = text(formData, "email")
  if (formData.get("intent") === "edit") return { step: "email", email }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email)) {
    return {
      step: "email",
      email,
      error: (await getT())("signIn.invalidEmail"),
    }
  }
  if (formData.get("intent") !== "sign-in") {
    // Home realm discovery: addresses of an organization with SSO go to its provider.
    const found = await discoverSso(email, formData)
    if (found?.enforced) redirect(found.redirect)
    return { step: "password", email, sso: found?.redirect }
  }

  let next: Next
  try {
    next = await apiWithSession<Next>("/password", {
      request: requestId(formData),
      email,
      password: raw(formData, "password"),
      remember: formData.get("remember") === "on",
    })
  } catch (error) {
    return {
      step: "password",
      email,
      ...(await message(error, "signIn.failed")),
    }
  }
  if ("second_step" in next)
    redirect(
      `/code?${new URLSearchParams({ step: next.second_step, request: requestId(formData) ?? "", invitation: text(formData, "invitation") })}`
    )
  redirect(after(next.redirect, formData))
}

type Discovered = { redirect: string; enforced: boolean }

/** The provider of the address's organization (enterprise SSO), if it has one. */
async function discoverSso(
  email: string,
  formData: FormData
): Promise<Discovered | undefined> {
  try {
    return await apiWithSession<Discovered | undefined>("/sso/discover", {
      email,
      request: requestId(formData),
    })
  } catch {
    return undefined
  }
}

/** Single sign-on by the address, where passwords are switched off. */
export async function signInWithSso(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  const email = text(formData, "email")
  const found = await discoverSso(email, formData)
  if (!found) return { error: (await getT())("signIn.ssoNone") }
  redirect(found.redirect)
}

/** The code of the authenticator app after the password. */
export async function signInWithTotp(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let next: Done
  try {
    next = await apiWithSession<Done>("/totp", {
      ceremony_id: text(formData, "step"),
      code: text(formData, "code"),
    })
  } catch (error) {
    return message(error, "code.wrong")
  }
  redirect(after(next.redirect, formData))
}

export async function signInWithCode(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let next: Done
  try {
    next = await apiWithSession<Done>("/recovery", {
      request: requestId(formData),
      email: text(formData, "email"),
      code: text(formData, "code"),
    })
  } catch (error) {
    return message(error, "signIn.recoveryFailed")
  }
  redirect(after(next.redirect, formData))
}

export async function passkeyStart(): Promise<Started> {
  try {
    return {
      ceremony: await api<Ceremony>("/passkey/start", {
        method: "POST",
        body: {},
      }),
    }
  } catch (error) {
    return message(error, "common.failed")
  }
}

export async function passkeyFinish(
  ceremonyId: string,
  credential: unknown,
  formData: FormData
): Promise<FormState> {
  try {
    const next = await apiWithSession<Done>("/passkey/finish", {
      request: requestId(formData),
      ceremony_id: ceremonyId,
      credential,
      remember: formData.get("remember") === "on",
    })
    return { redirect: after(next.redirect, formData) }
  } catch (error) {
    return message(error, "signIn.passkeyFailed")
  }
}

export async function continueAs(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let next: Done
  try {
    next = await api<Done>("/continue", {
      method: "POST",
      body: { request: requestId(formData) },
    })
  } catch (error) {
    return message(error, "common.failed")
  }
  redirect(next.redirect)
}

export async function signOut(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let next: Done
  try {
    next = await apiWithSession<Done>("/sign-out", {
      client_id: text(formData, "client_id") || null,
      uri: text(formData, "uri") || null,
      state: text(formData, "state") || null,
    })
  } catch (error) {
    return message(error, "common.failed")
  }
  revalidatePath("/", "layout")
  redirect(next.redirect)
}

// ---------------------------------------------------------------- invitations

export async function joinWithPassword(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let next: Done
  try {
    next = await apiWithSession<Done>("/invitation/password", {
      token: text(formData, "token"),
      name: text(formData, "name"),
      password: raw(formData, "password"),
    })
  } catch (error) {
    return message(error, "join.invalid")
  }
  redirect(next.redirect)
}

export async function joinStart(formData: FormData): Promise<Started> {
  try {
    return {
      ceremony: await api<Ceremony>("/invitation/passkey/start", {
        method: "POST",
        body: { token: text(formData, "token"), name: text(formData, "name") },
      }),
    }
  } catch (error) {
    return message(error, "join.invalid")
  }
}

export async function joinFinish(
  ceremonyId: string,
  credential: unknown
): Promise<FormState> {
  try {
    return await apiWithSession<Done>("/invitation/passkey/finish", {
      ceremony_id: ceremonyId,
      credential,
    })
  } catch (error) {
    return message(error, "join.invalid")
  }
}

/** Accepts an invitation with the signed-in account. */
export async function acceptInvitation(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let next: Done
  try {
    next = await api<Done>("/invitation/accept", {
      method: "POST",
      body: { token: text(formData, "token") },
    })
  } catch (error) {
    return message(error, "join.invalid")
  }
  redirect(next.redirect)
}

// ---------------------------------------------------------------- organizations

/** Continues a pending request with an organization. */
export async function chooseOrganization(
  organization: string,
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  let next: Done
  try {
    next = await api<Done>("/organization", {
      method: "POST",
      body: { request: requestId(formData), organization },
    })
  } catch (error) {
    return message(error, "common.failed")
  }
  redirect(next.redirect)
}

export async function inviteMember(
  organization: string,
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const { link } = await api<{ link: string | null }>(
      `/organizations/${organization}/invitations`,
      {
        method: "POST",
        body: {
          email: text(formData, "email"),
          roles: formData.getAll("roles").map(String),
        },
      }
    )
    revalidatePath(`/organizations/${organization}`)
    return link ? { link } : { ok: true }
  } catch (error) {
    return message(error, "common.failed")
  }
}

async function changeOrganization(
  organization: string,
  call: () => Promise<unknown>
): Promise<FormState> {
  try {
    await call()
  } catch (error) {
    return message(error, "common.failed")
  }
  revalidatePath(`/organizations/${organization}`)
  return { ok: true }
}

export async function withdrawMember(
  organization: string,
  email: string,
  _state: FormState
) {
  return changeOrganization(organization, () =>
    api(
      `/organizations/${organization}/invitations/${encodeURIComponent(email)}`,
      { method: "DELETE" }
    )
  )
}

export async function setMemberRoles(
  organization: string,
  member: string,
  _state: FormState,
  formData: FormData
) {
  return changeOrganization(organization, () =>
    api(`/organizations/${organization}/members/${member}`, {
      method: "PUT",
      body: { roles: formData.getAll("roles").map(String) },
    })
  )
}

export async function removeMember(
  organization: string,
  member: string,
  _state: FormState
) {
  return changeOrganization(organization, () =>
    api(`/organizations/${organization}/members/${member}`, {
      method: "DELETE",
    })
  )
}

/** Leaves an organization. */
export async function leaveOrganization(
  organization: string,
  member: string,
  _state: FormState
) {
  return change(() =>
    api(`/organizations/${organization}/members/${member}`, {
      method: "DELETE",
    })
  )
}

// ---------------------------------------------------------------- by mail

/** Sends a link; the answer does not tell whether there is an account. */
async function sendLink(path: string, formData: FormData): Promise<FormState> {
  try {
    await api(path, {
      method: "POST",
      body: { email: text(formData, "email"), request: requestId(formData) },
    })
    return { sent: true }
  } catch (error) {
    return message(error, "common.failed")
  }
}

export async function signUp(_state: FormState, formData: FormData) {
  return sendLink("/sign-up", formData)
}

export async function requestReset(_state: FormState, formData: FormData) {
  return sendLink("/reset", formData)
}

export async function changeEmail(_state: FormState, formData: FormData) {
  return sendLink("/me/email", formData)
}

export async function resetPassword(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    await api("/reset/password", {
      method: "POST",
      body: {
        token: text(formData, "token"),
        password: raw(formData, "password"),
      },
    })
  } catch (error) {
    return message(error, "reset.invalid")
  }
  redirect("/sign-in?done=reset")
}

export async function resetStart(formData: FormData): Promise<Started> {
  try {
    return {
      ceremony: await api<Ceremony>("/reset/passkey/start", {
        method: "POST",
        body: { token: text(formData, "token") },
      }),
    }
  } catch (error) {
    return message(error, "reset.invalid")
  }
}

export async function resetFinish(
  ceremonyId: string,
  credential: unknown
): Promise<FormState> {
  try {
    return await apiWithSession<Done>("/reset/passkey/finish", {
      ceremony_id: ceremonyId,
      credential,
    })
  } catch (error) {
    return message(error, "reset.invalid")
  }
}

export async function confirmEmail(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    await api("/email", {
      method: "POST",
      body: { token: text(formData, "token") },
    })
  } catch (error) {
    return message(error, "email.invalid")
  }
  redirect("/sign-in?done=email")
}

// ---------------------------------------------------------------- own account

async function change(call: () => Promise<unknown>): Promise<FormState> {
  try {
    await call()
  } catch (error) {
    return message(error, "common.failed")
  }
  revalidatePath("/account")
  return { ok: true }
}

export async function updateProfile(_state: FormState, formData: FormData) {
  return change(() =>
    api("/me", {
      method: "PUT",
      body: { display_name: text(formData, "display_name") },
    })
  )
}

export async function setPassword(_state: FormState, formData: FormData) {
  return change(() =>
    api("/me/password", {
      method: "POST",
      body: { password: raw(formData, "password") },
    })
  )
}

export async function newRecoveryCodes(): Promise<FormState> {
  try {
    const { codes } = await api<{ codes: string[] }>("/me/recovery-codes", {
      method: "POST",
      body: {},
    })
    revalidatePath("/account")
    return { codes }
  } catch (error) {
    return message(error, "common.failed")
  }
}

export async function addPasskeyStart(formData: FormData): Promise<Started> {
  try {
    return {
      ceremony: await api<Ceremony>("/me/passkeys/start", {
        method: "POST",
        body: { name: text(formData, "name") },
      }),
    }
  } catch (error) {
    return message(error, "common.failed")
  }
}

export async function addPasskeyFinish(
  ceremonyId: string,
  credential: unknown
): Promise<FormState> {
  return change(() =>
    api("/me/passkeys/finish", {
      method: "POST",
      body: { ceremony_id: ceremonyId, credential },
    })
  )
}

export async function removePasskey(id: string, _state: FormState) {
  return change(() =>
    api(`/me/passkeys/${encodeURIComponent(id)}`, { method: "DELETE" })
  )
}

export async function endSession(id: string, _state: FormState) {
  return change(() =>
    api(`/me/sessions/${encodeURIComponent(id)}`, { method: "DELETE" })
  )
}

export async function startTotp(): Promise<FormState> {
  try {
    const { secret, uri } = await api<{ secret: string; uri: string }>(
      "/me/totp/start",
      { method: "POST", body: {} }
    )
    const svg = renderSVG(uri, { ecc: "M", border: 2 })
    return {
      totp: {
        secret,
        qr: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
      },
    }
  } catch (error) {
    return message(error, "common.failed")
  }
}

export async function finishTotp(_state: FormState, formData: FormData) {
  return change(() =>
    api("/me/totp/finish", {
      method: "POST",
      body: { code: text(formData, "code") },
    })
  )
}

export async function removeTotp() {
  return change(() => api("/me/totp", { method: "DELETE" }))
}

export async function eraseAccount(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    await api("/me", {
      method: "DELETE",
      body: { email: text(formData, "email") },
    })
  } catch (error) {
    return message(error, "common.failed")
  }
  redirect("/signed-out")
}
