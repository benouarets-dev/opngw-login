/** Query parameters of a page as Next.js passes them. */
export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>

/** The first value of a query parameter, `undefined` when it is missing or empty. */
export function first(
  value: string | string[] | undefined
): string | undefined {
  const text = Array.isArray(value) ? value[0] : value
  return text || undefined
}

/** `path` with the parameters that are set. */
export function withQuery(
  path: string,
  params: Record<string, string | null | undefined>
): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params))
    if (value) query.set(key, value)
  const text = query.toString()
  return text ? `${path}?${text}` : path
}
