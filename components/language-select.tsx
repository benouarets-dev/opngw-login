"use client"

import { NativeSelect } from "@/components/ui/native-select"
import type { Language } from "@/lib/language"
import { cn } from "@/lib/utils"

/** Compact Clerk-style language dropdown keeping current page query parameters. */
export function LanguageSelect({
  locale,
  label,
  options,
  className,
}: {
  locale: Language
  label: string
  options: { code: Language; name: string; href: string }[]
  className?: string
}) {
  return (
    <NativeSelect
      className={cn(
        "[&_select]:h-8 [&_select]:min-w-28 [&_select]:rounded-lg [&_select]:border [&_select]:border-border/80 [&_select]:bg-card/80 [&_select]:text-xs [&_select]:shadow-sm dark:[&_select]:border-white/[0.1] dark:[&_select]:bg-white/[0.04]",
        className
      )}
      aria-label={label}
      value={locale}
      onChange={(event) => {
        const target = options.find((opt) => opt.code === event.target.value)
        if (target) window.location.assign(target.href)
      }}
    >
      {options.map((opt) => (
        <option
          key={opt.code}
          value={opt.code}
          className="bg-popover text-popover-foreground"
        >
          {opt.name}
        </option>
      ))}
    </NativeSelect>
  )
}
