import { BrandMark, OpngwLogo } from "@/components/brand"
import { LanguageMenu, ThemeToggle } from "@/components/auth/shell-controls"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { getT } from "@/lib/i18n/server"
import { LANGUAGES } from "@/lib/language"
import type { Context } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Names of the languages in their own language. */
const LANGUAGE_NAMES = { en: "English", de: "Deutsch" } as const

const WIDTHS = {
  sm: "max-w-sm",
  "2xl": "max-w-2xl",
  "4xl": "max-w-4xl",
} as const

/** "Secured by opngw" under every page. */
async function SecuredBy({ className }: { className?: string }) {
  const t = await getT()
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 text-xs text-muted-foreground",
        className
      )}
    >
      <span>{t("shell.securedBy")}</span>
      <OpngwLogo className="opacity-80" />
    </div>
  )
}

/** Links of the realm, the language menu and the theme toggle. */
async function PageFooter({
  context,
  query,
  floating,
}: {
  context: Context | null
  query?: Record<string, string | undefined>
  floating?: boolean
}) {
  const t = await getT()
  const links = context?.branding.links ?? {}
  const keys = (["imprint", "privacy", "terms", "support"] as const).filter(
    (key) => links[key]
  )
  const options = LANGUAGES.map((code) => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(query ?? {}))
      if (value) params.set(key, value)
    params.set("lang", code)
    return { code, name: LANGUAGE_NAMES[code], href: `?${params}` }
  })
  return (
    <footer
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground",
        floating &&
          "self-center rounded-full border bg-background/85 px-3 py-1 shadow-sm backdrop-blur-md"
      )}
    >
      {keys.length > 0 && (
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {keys.map((key) => (
            <a
              key={key}
              href={links[key]}
              rel="noreferrer"
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              {t(`links.${key}`)}
            </a>
          ))}
        </nav>
      )}
      <div className="flex items-center gap-1">
        <LanguageMenu options={options} />
        <ThemeToggle />
      </div>
    </footer>
  )
}

/**
 * Frame of every sign-in page: the realm's background (colour or picture, centred or beside the
 * content), a centred card with the realm's logo and name, title and description, the task of the
 * page, links below it and "secured by opngw"; language and theme under the card.
 */
export async function AuthShell({
  context,
  title,
  description,
  query,
  width = "sm",
  bare,
  links,
  children,
}: {
  context: Context | null
  title?: React.ReactNode
  description?: React.ReactNode
  /** Parameters of the page, kept when the language changes. */
  query?: Record<string, string | undefined>
  width?: keyof typeof WIDTHS
  /** Renders the children without the card (pages that bring their own cards). */
  bare?: boolean
  /** Secondary links under the task ("Don't have an account? Sign up"). */
  links?: React.ReactNode
  children?: React.ReactNode
}) {
  const brand = context?.branding ?? {}
  // Pictures belong to the small sign-in card; wide pages are about content.
  const picture = width === "sm" ? context?.assets.background : undefined
  const side = Boolean(picture && brand.layout && brand.layout !== "center")
  return (
    <div
      className={cn(
        "relative flex min-h-svh bg-background",
        brand.layout === "right" && "flex-row-reverse"
      )}
    >
      {picture && !side && (
        // eslint-disable-next-line @next/next/no-img-element -- served by this origin (/assets)
        <img
          src={picture}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <main
        className={cn(
          "relative flex min-h-svh w-full flex-col items-center px-4 py-8 sm:px-6",
          side && "lg:w-1/2 xl:w-2/5"
        )}
      >
        <div
          className={cn("my-auto flex w-full flex-col gap-6", WIDTHS[width])}
        >
          {bare ? (
            <>
              {children}
              <SecuredBy />
            </>
          ) : (
            <Card className="gap-6 pt-8 shadow-lg shadow-black/5 dark:shadow-black/40">
              <CardHeader className="gap-1.5 px-6 sm:px-8">
                <BrandMark context={context} className="mb-4" />
                {title && (
                  <h1 className="text-xl font-semibold tracking-tight wrap-anywhere">
                    {title}
                  </h1>
                )}
                {description && (
                  <div className="text-sm text-balance wrap-anywhere text-muted-foreground">
                    {description}
                  </div>
                )}
              </CardHeader>
              {(children || links) && (
                <CardContent className="flex flex-col gap-5 px-6 pb-2 sm:px-8">
                  {children}
                  {links && (
                    <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-sm text-muted-foreground">
                      {links}
                    </div>
                  )}
                </CardContent>
              )}
              <CardFooter className="justify-center py-3">
                <SecuredBy />
              </CardFooter>
            </Card>
          )}
          <PageFooter
            context={context}
            query={query}
            floating={Boolean(picture && !side)}
          />
        </div>
      </main>
      {side && (
        <div aria-hidden className="relative hidden flex-1 lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element -- served by this origin (/assets) */}
          <img
            src={picture}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      )}
    </div>
  )
}

/** A link in the text style of the sign-in pages. */
export function TextLink({
  href,
  children,
  className,
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <a
      href={href}
      className={cn(
        "font-medium text-foreground underline underline-offset-4 hover:text-primary",
        className
      )}
    >
      {children}
    </a>
  )
}

/** "or" between two ways to sign in. */
export async function Or() {
  const t = await getT()
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      <span>{t("signIn.or")}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

/** A page of a host without sign-in pages, or of a link that does not work. */
export async function Unavailable({
  title,
  text,
  context = null,
}: {
  title?: string
  text?: string
  context?: Context | null
}) {
  const t = await getT()
  return (
    <AuthShell context={context} title={title ?? t("shell.unavailable")}>
      <p role="alert" className="text-sm text-muted-foreground">
        {text ?? t("shell.unavailableHint")}
      </p>
    </AuthShell>
  )
}
