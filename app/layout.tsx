import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { headers } from "next/headers"
// Sonner's styles as a file: its runtime <style> injection is blocked by the CSP.
import "sonner/dist/styles.css"

import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { getContext } from "@/lib/api"
import { brandStyle } from "@/lib/brand"
import { I18nProvider } from "@/lib/i18n/client"
import { getLocale, getT } from "@/lib/i18n/server"
import { cn } from "@/lib/utils"

import "./globals.css"

// Fonts are downloaded at build time and served from this origin (no runtime calls).
const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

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

/**
 * The request host selects the directory; its branding (colours, radius, page background, theme)
 * becomes CSS variables on <html>. Unknown hosts and an unreachable API have no context: the pages
 * show the neutral "not available" state then.
 */
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [nonce, locale, context] = await Promise.all([
    headers().then((list) => list.get("x-nonce") ?? undefined),
    getLocale(),
    getContext(),
  ])
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn("font-sans antialiased", sans.variable, mono.variable)}
      style={context ? brandStyle(context.branding) : undefined}
    >
      <body>
        <ThemeProvider
          nonce={nonce}
          defaultTheme={context?.branding.theme ?? "system"}
        >
          <I18nProvider locale={locale}>
            <TooltipProvider>
              {children}
              <Toaster position="top-center" />
            </TooltipProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
