"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Compact Light/Dark theme toggle button using CSS dark variants to avoid hydration flicker. */
export function ThemeToggle({
  label,
  className,
}: {
  label: string
  className?: string
}) {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={cn(
        "border-border/80 bg-card/80 text-muted-foreground shadow-sm hover:text-foreground dark:border-white/[0.1] dark:bg-white/[0.04]",
        className
      )}
    >
      <SunIcon className="hidden size-3.5 dark:block" aria-hidden="true" />
      <MoonIcon className="block size-3.5 dark:hidden" aria-hidden="true" />
    </Button>
  )
}
