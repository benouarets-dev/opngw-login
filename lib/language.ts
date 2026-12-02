export const LANGUAGES = ["en", "de"] as const
export type Language = (typeof LANGUAGES)[number]
export const LANGUAGE_COOKIE = "opngw_language"

export function isLanguage(
  value: string | null | undefined
): value is Language {
  return LANGUAGES.includes(value as Language)
}
