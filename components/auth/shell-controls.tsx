"use client"

import { CheckIcon, LanguagesIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useI18n } from "@/lib/i18n/client"

/** Languages as links (`?lang=` sets the cookie in the proxy): a full navigation re-renders the page. */
export function LanguageMenu({
  options,
}: {
  options: { code: string; name: string; href: string }[]
}) {
  const { t, locale } = useI18n()
  const current = options.find((option) => option.code === locale)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label={t("links.language")}
            className="text-muted-foreground"
          />
        }
      >
        <LanguagesIcon data-icon="inline-start" />
        {current?.name}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.code}
            render={
              <a href={option.href} hrefLang={option.code} lang={option.code} />
            }
          >
            <span className="flex-1">{option.name}</span>
            {option.code === locale && <CheckIcon />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Light ↔ dark; the icon follows the class on <html>, so there is no hydration flicker. */
export function ThemeToggle() {
  const { t } = useI18n()
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={t("links.theme")}
      title={t("links.theme")}
      className="text-muted-foreground"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  )
}
