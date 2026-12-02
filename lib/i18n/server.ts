import "server-only"

import { cookies, headers } from "next/headers"

import { LANGUAGE_COOKIE, isLanguage } from "@/lib/language"

import { MESSAGES, translator, type Locale } from "."

/** Language from the address, else the cookie, else `Accept-Language`, else English. */
export async function getLocale(): Promise<Locale> {
  const [jar, list] = await Promise.all([cookies(), headers()])
  const chosen = list.get("x-sign-in-language")
  if (isLanguage(chosen)) return chosen
  const cookie = jar.get(LANGUAGE_COOKIE)?.value
  if (isLanguage(cookie)) return cookie
  return /^de\b/i.test((list.get("accept-language") ?? "").trim()) ? "de" : "en"
}

/** Translate function for Server Components and Server Actions. */
export async function getT() {
  return translator(MESSAGES[await getLocale()])
}
