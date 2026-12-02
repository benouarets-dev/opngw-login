import type { Branding } from "@/lib/types"

/** Black or white, whichever is easier to read on `color` (WCAG relative luminance). */
export function readableOn(color: string): string {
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

/** The brand as CSS variables for `<html>`; app/globals.css uses them. */
export function brandStyle(brand: Branding): React.CSSProperties {
  const style: Record<string, string> = {}
  const color = (name: string, value?: string) => {
    if (value) style[`--brand-${name}`] = value
  }
  color("primary", brand.primary)
  color("primary-dark", brand.primary_dark)
  color("page", brand.background)
  color("page-dark", brand.background_dark)
  if (brand.primary) style["--brand-on-primary"] = readableOn(brand.primary)
  if (brand.primary_dark)
    style["--brand-on-primary-dark"] = readableOn(brand.primary_dark)
  if (brand.radius !== undefined) style["--brand-radius"] = `${brand.radius}px`
  return style as React.CSSProperties
}
