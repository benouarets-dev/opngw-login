import type { Branding, Context } from "@/lib/types"

/** Black or white, whichever is easier to read on `color` (WCAG relative luminance). */
export function readableOn(color: string): string | undefined {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return undefined
  const channel = (at: number) => {
    const value = parseInt(color.slice(at, at + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  const luminance =
    0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05)
    ? "#000000"
    : "#ffffff"
}

/** The brand as CSS variables for `<html>`; app/globals.css maps them onto the shadcn tokens. */
export function brandStyle(brand: Branding): React.CSSProperties {
  const style: Record<string, string> = {}
  const color = (name: string, value?: string | null) => {
    if (value) style[`--brand-${name}`] = value
  }
  color("primary", brand.primary)
  color("primary-dark", brand.primary_dark)
  color("page", brand.background)
  color("page-dark", brand.background_dark)
  color("on-primary", brand.primary && readableOn(brand.primary))
  color("on-primary-dark", brand.primary_dark && readableOn(brand.primary_dark))
  if (typeof brand.radius === "number" && brand.radius >= 0)
    style["--brand-radius"] = `${brand.radius}px`
  return style as React.CSSProperties
}

/** Name of what people sign in to: brand title, application or directory. */
export function brandName(context: Context | null): string {
  return (
    context?.branding.title?.trim() ||
    context?.client ||
    context?.realm ||
    "opngw"
  )
}
