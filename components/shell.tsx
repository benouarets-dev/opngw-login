import { OpngwIcon, OpngwLogo } from "@/components/brand-mark"
import { LanguageSelect } from "@/components/language-select"
import { ThemeToggle } from "@/components/theme-toggle"
import { Separator } from "@/components/ui/separator"
import { getLocale, getT } from "@/lib/i18n/server"
import { LANGUAGES } from "@/lib/language"
import type { Context } from "@/lib/types"
import { cn } from "@/lib/utils"

const LANGUAGE_NAMES = { en: "English", de: "Deutsch" }

/** “or” between two ways to sign in. */
export async function Or() {
  const t = await getT()
  return (
    <div className="flex items-center gap-3.5 text-xs text-muted-foreground/85">
      <Separator className="flex-1 bg-border/80" />
      <span>{t("signIn.or")}</span>
      <Separator className="flex-1 bg-border/80" />
    </div>
  )
}

/** Brand identity header mark (custom tenant logo, opngw icon + custom title, or default opngw wordmark). */
export function BrandHeaderMark({
  context,
  className,
}: {
  context: Context | null
  className?: string
}) {
  const brand = context?.branding ?? {}
  const assets = context?.assets ?? {}
  const name = brand.title ?? context?.client ?? context?.realm ?? "opngw"
  const hasCustomLogo = Boolean(assets.logo || assets.logo_dark)
  const hasCustomTitle = Boolean(
    brand.title && brand.title.trim().toLowerCase() !== "opngw"
  )
  return (
    <div className={cn("flex items-center", className)}>
      {assets.logo && (
        // eslint-disable-next-line @next/next/no-img-element -- served by this origin, no optimization
        <img
          src={assets.logo}
          alt={name}
          className={cn(
            "max-h-8 max-w-44 object-contain object-left",
            assets.logo_dark && "dark:hidden"
          )}
        />
      )}
      {assets.logo_dark && (
        // eslint-disable-next-line @next/next/no-img-element -- served by this origin, no optimization
        <img
          src={assets.logo_dark}
          alt={name}
          className="hidden max-h-8 max-w-44 object-contain object-left dark:block"
        />
      )}
      {!hasCustomLogo &&
        (hasCustomTitle ? (
          <span className="inline-flex items-center gap-2.5">
            <OpngwIcon size="md" />
            <span className="text-sm font-semibold tracking-tight text-card-foreground">
              {brand.title}
            </span>
          </span>
        ) : (
          <OpngwLogo size="md" alt={name} />
        ))}
    </div>
  )
}

/** Frame of every page: Clerk-inspired elevated card, vertical side badge, language dropdown, and theme toggle. */
export async function Shell({
  context,
  title,
  description,
  query,
  wide,
  unstyledCard,
  footer,
  children,
}: {
  context: Context | null
  title?: string
  description?: React.ReactNode
  /** Parameters of the page, kept when the language changes. */
  query?: Record<string, string | undefined>
  wide?: boolean
  /** Renders children directly inside the Clerk outer card box (e.g. two-column Account portal). */
  unstyledCard?: boolean
  footer?: React.ReactNode
  children?: React.ReactNode
}) {
  const [t, locale] = await Promise.all([getT(), getLocale()])
  const brand = context?.branding ?? {}
  const assets = context?.assets ?? {}
  const picture = wide ? undefined : assets.background
  const side = picture && brand.layout && brand.layout !== "center"
  const links = (["imprint", "privacy", "terms", "support"] as const).filter(
    (key) => brand.links?.[key]
  )

  const languageOptions = LANGUAGES.map((code) => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(query ?? {}))
      if (value) params.set(key, value)
    params.set("lang", code)
    return { code, name: LANGUAGE_NAMES[code], href: `?${params}` }
  })

  return (
    <div
      className={cn(
        "relative flex h-svh overflow-hidden",
        !picture && "login-backdrop",
        brand.layout === "right" && "flex-row-reverse"
      )}
    >
      {picture && !side && (
        // eslint-disable-next-line @next/next/no-img-element -- served by this origin, no optimization
        <img
          src={picture}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <main
        className={cn(
          "relative flex h-full w-full flex-col items-center gap-3 overflow-y-auto px-4 py-2 sm:px-12 sm:py-3",
          side && "lg:w-1/2 xl:w-2/5"
        )}
      >
        <div
          className={cn(
            "relative mt-auto w-full",
            unstyledCard ? "max-w-4xl" : wide ? "max-w-2xl" : "max-w-[400px]"
          )}
        >
          {/* Clerk-style vertical "Secured by opngw" side tab on the upper-left edge of the card. */}
          <div
            className={cn(
              "pointer-events-none absolute top-2 right-full z-0 hidden h-8 w-max origin-bottom-right -rotate-90 items-center gap-2 rounded-t-lg bg-primary px-3.5 text-[0.7rem] font-medium tracking-[0.01em] whitespace-nowrap text-white shadow-[0_-2px_10px_rgba(0,0,0,0.12)] select-none",
              wide || unstyledCard
                ? "lg:inline-flex"
                : "min-[480px]:inline-flex"
            )}
          >
            <span className="shrink-0 opacity-95">{t("shell.securedBy")}</span>
            <OpngwLogo size="xs" lightInk="white" darkInk="white" />
          </div>

          <div className="relative z-10 w-full overflow-hidden rounded-[calc(var(--radius)*2.2)] border border-border/80 bg-muted/70 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08),0_4px_12px_-2px_rgba(0,0,0,0.04)] dark:border-white/[0.08] dark:bg-muted/40 dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.04)]">
            {unstyledCard ? (
              children
            ) : (
              <>
                <section
                  className={cn(
                    "bg-card px-7 py-8 text-card-foreground sm:px-9 sm:py-9",
                    footer
                      ? "rounded-b-[calc(var(--radius)*2)] border-b border-border/80 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)] dark:border-white/[0.08] dark:shadow-[0_4px_20px_rgba(0,0,0,0.35)]"
                      : cn(
                          "rounded-b-[calc(var(--radius)*2)] border-b border-border/80 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)] dark:border-white/[0.08] dark:shadow-[0_4px_20px_rgba(0,0,0,0.35)]",
                          wide
                            ? "lg:rounded-b-none lg:border-b-0 lg:shadow-none"
                            : "min-[480px]:rounded-b-none min-[480px]:border-b-0 min-[480px]:shadow-none"
                        )
                  )}
                >
                  <header className={cn("flex flex-col", children && "mb-6")}>
                    <BrandHeaderMark context={context} className="mb-6" />
                    {title && (
                      <h1 className="text-[1.25rem] leading-tight font-semibold tracking-[-0.02em] wrap-anywhere text-card-foreground">
                        {title}
                      </h1>
                    )}
                    {description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {description}
                      </p>
                    )}
                  </header>
                  {children && (
                    <div className="flex flex-col gap-5">{children}</div>
                  )}
                </section>

                {footer && (
                  <div
                    className={cn(
                      "flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 border-b border-border/60 px-6 py-4 text-[0.8125rem] dark:border-white/[0.06]",
                      wide ? "lg:border-b-0" : "min-[480px]:border-b-0"
                    )}
                  >
                    {footer}
                  </div>
                )}
              </>
            )}

            {/* Mobile fallback when the viewport is too narrow for the protruding side tab. */}
            <div
              className={cn(
                "flex items-center justify-center gap-2 border-t border-border/60 px-6 py-3.5 text-xs text-muted-foreground/85 dark:border-white/[0.06]",
                wide || unstyledCard ? "lg:hidden" : "min-[480px]:hidden"
              )}
            >
              <span>{t("shell.securedBy")}</span>
              <OpngwLogo size="sm" className="opacity-85" />
            </div>
          </div>
        </div>

        <footer
          className={cn(
            "mb-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-muted-foreground",
            picture &&
              !side &&
              "rounded-full border border-border/60 bg-card/85 px-4 py-1.5 shadow-sm backdrop-blur-md"
          )}
        >
          {links.map((key) => (
            <a
              key={key}
              href={brand.links?.[key]}
              rel="noreferrer"
              className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {t(`links.${key}`)}
            </a>
          ))}
          <div className="flex items-center gap-2">
            <LanguageSelect
              locale={locale}
              label={t("links.language")}
              options={languageOptions}
            />
            <ThemeToggle label={t("links.theme")} />
          </div>
        </footer>
      </main>
      {side && (
        <div aria-hidden className="relative hidden flex-1 lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element -- served by this origin, no optimization */}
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
