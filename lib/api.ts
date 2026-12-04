import "server-only"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { getLocale } from "@/lib/i18n/server"
import type { Context } from "@/lib/types"

// Server-side client of the sign-in API of opngw-control. Only this server talks to it; it passes on
// the host people used (it selects the directory) and the cookies of the browser.

const API_URL = process.env.OPNGW_LOGIN_API_URL ?? "http://127.0.0.1:8082"

/** Cookies of the sign-in API: the only ones that are passed on. */
const COOKIES = /^(__Host-)?opngw_(sso|browser)$/

/** Error answer: `{"error": code, "message": text}`. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message)
  }
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  body?: unknown
  /** `Authorization` header (the token of an SSO setup link). */
  authorization?: string
}

async function host(): Promise<string> {
  const list = await headers()
  return list.get("x-forwarded-host") ?? list.get("host") ?? ""
}

async function request(path: string, options: Options): Promise<Response> {
  const jar = (await cookies()).getAll().filter((c) => COOKIES.test(c.name))
  const headers: Record<string, string> = {
    accept: "application/json",
    "x-forwarded-host": await host(),
    // Language of mails.
    "accept-language": await getLocale(),
  }
  if (jar.length > 0)
    headers.cookie = jar.map((c) => `${c.name}=${c.value}`).join("; ")
  if (options.body !== undefined) headers["content-type"] = "application/json"
  if (options.authorization) headers.authorization = options.authorization
  return fetch(`${API_URL}/login/v1${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    redirect: "manual",
  })
}

async function parse<T>(response: Response): Promise<T> {
  if (response.status === 204 || response.status === 201) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error ?? "error",
      data?.message ?? response.statusText
    )
  }
  return data as T
}

/** Calls the sign-in API. */
export async function api<T>(path: string, options: Options = {}): Promise<T> {
  return parse<T>(await request(path, options))
}

/** Calls the SSO setup API with the token of a setup link (enterprise SSO). */
export async function setupApi<T>(
  token: string,
  path: string,
  options: Omit<Options, "authorization"> = {}
): Promise<T> {
  return api<T>(`/sso-setup${path}`, {
    ...options,
    authorization: `Bearer ${token}`,
  })
}

/** Like {@link api} for pages: without a session people sign in first. */
export async function load<T>(path: string): Promise<T> {
  try {
    return await api<T>(path)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/sign-in")
    throw error
  }
}

/** Calls an endpoint that sets or clears the session and relays its cookies (Server Actions only). */
export async function apiWithSession<T>(
  path: string,
  body: unknown
): Promise<T> {
  const response = await request(path, { method: "POST", body })
  const data = await parse<T>(response)
  const jar = await cookies()
  for (const header of response.headers.getSetCookie()) {
    const [pair, ...attributes] = header.split(";").map((part) => part.trim())
    const at = pair.indexOf("=")
    const name = pair.slice(0, at)
    if (!COOKIES.test(name)) continue
    const age = attributes.find((a) => /^max-age=/i.test(a))?.slice(8)
    const maxAge = age === undefined ? undefined : Number(age)
    jar.set(name, pair.slice(at + 1), {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: attributes.some((a) => /^secure$/i.test(a)),
      maxAge,
      ...(maxAge === 0 ? { expires: new Date(0) } : {}),
    })
  }
  return data
}

/** Passes a request on to the API as it is (OpenID endpoints, pictures). */
export async function forward(
  request: Request,
  path: string
): Promise<Response> {
  const list = new Headers({ "x-forwarded-host": await host() })
  for (const name of [
    "authorization",
    "content-type",
    "cookie",
    "origin",
    "accept",
  ]) {
    const value = request.headers.get(name)
    if (value) list.set(name, value)
  }
  const { search } = new URL(request.url)
  const response = await fetch(`${API_URL}${path}${search}`, {
    method: request.method,
    headers: list,
    body: request.method === "POST" ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    redirect: "manual",
  })
  const out = new Headers()
  for (const [name, value] of response.headers) {
    if (
      !/^(connection|content-length|transfer-encoding|keep-alive|date|set-cookie)$/i.test(
        name
      )
    )
      out.append(name, value)
  }
  for (const cookie of response.headers.getSetCookie())
    out.append("set-cookie", cookie)
  return new Response(response.status === 204 ? null : response.body, {
    status: response.status,
    headers: out,
  })
}

/** What the pages show: directory, application, brand; `null` on unknown hosts. */
export const getContext = cache(async (): Promise<Context | null> => {
  const list = await headers()
  const id = list.get("x-sign-in-request")
  const invitation = list.get("x-sign-in-invitation")
  const query = new URLSearchParams()
  if (id) query.set("request", id)
  if (invitation) query.set("invitation", invitation)
  try {
    return normalize(await api<Context>(`/context?${query}`))
  } catch {
    return null
  }
})

/** Fills optional parts of a context; anything that is not a context (wrong upstream) is `null`. */
export function normalize(context: Context | null | undefined): Context | null {
  if (
    !context ||
    typeof context !== "object" ||
    typeof context.realm !== "string"
  )
    return null
  return {
    ...context,
    branding: context.branding ?? {},
    assets: context.assets ?? {},
    providers: context.providers ?? [],
  }
}
