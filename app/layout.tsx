import type { Metadata, Viewport } from "next"
import { headers } from "next/headers"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { getContext } from "@/lib/api"
import { brandStyle } from "@/lib/brand"
import { I18nProvider } from "@/lib/i18n/client"
import { getLocale, getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const [context, t] = await Promise.all([getContext(), getT()])
  const name = context?.branding.title ?? context?.client ?? context?.realm
  return {
    title: {
      default: name ?? t("signIn.title"),
      template: name ? `%s · ${name}` : "%s",
    },
    robots: { index: false, follow: false },
    icons: context?.assets.favicon
      ? { icon: context.assets.favicon }
      : {
          icon: [
            {
              url: "/brand/opngw-icon-black.png",
              media: "(prefers-color-scheme: light)",
            },
            {
              url: "/brand/opngw-icon-white.png",
              media: "(prefers-color-scheme: dark)",
            },
          ],
        },
  }
}

export const viewport: Viewport = { colorScheme: "light dark" }

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [list, locale, context] = await Promise.all([
    headers(),
    getLocale(),
    getContext(),
  ])
  const theme = context?.branding.theme ?? "system"
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className="font-sans antialiased"
      style={context ? brandStyle(context.branding) : undefined}
    >
      <body>
        <ThemeProvider
          nonce={list.get("x-nonce") ?? undefined}
          defaultTheme={theme}
        >
          <I18nProvider locale={locale}>{children}</I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
