import { brandName } from "@/lib/brand"
import type { Context } from "@/lib/types"
import { cn } from "@/lib/utils"

// opngw's own marks (public/brand) and the mark of a realm (its logo, or its name).

/** The opngw wordmark, black on light and white on dark. */
export function OpngwLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex h-3.5 w-[78px] shrink-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static asset of this origin */}
      <img
        src="/brand/opngw-black.png"
        alt="opngw"
        width={3446}
        height={614}
        className="size-full object-contain dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static asset of this origin */}
      <img
        src="/brand/opngw-white.png"
        alt="opngw"
        width={3446}
        height={614}
        className="hidden size-full object-contain dark:block"
      />
    </span>
  )
}

/** The opngw icon (decorative). */
function OpngwIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex h-5 w-8 shrink-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static asset of this origin */}
      <img
        src="/brand/opngw-icon-black.png"
        alt=""
        width={707}
        height={448}
        className="size-full object-contain dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static asset of this origin */}
      <img
        src="/brand/opngw-icon-white.png"
        alt=""
        width={707}
        height={448}
        className="hidden size-full object-contain dark:block"
      />
    </span>
  )
}

/**
 * Logo and name of the realm: its own logo (light and dark), else the opngw icon with its name,
 * else the opngw wordmark.
 */
export function BrandMark({
  context,
  className,
}: {
  context: Context | null
  className?: string
}) {
  const name = brandName(context)
  const assets = context?.assets ?? {}
  if (assets.logo || assets.logo_dark) {
    return (
      <div className={cn("flex h-8 items-center", className)}>
        {assets.logo && (
          // eslint-disable-next-line @next/next/no-img-element -- served by this origin (/assets)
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
          // eslint-disable-next-line @next/next/no-img-element -- served by this origin (/assets)
          <img
            src={assets.logo_dark}
            alt={name}
            className={cn(
              "max-h-8 max-w-44 object-contain object-left",
              assets.logo && "hidden dark:block"
            )}
          />
        )}
      </div>
    )
  }
  if (name.toLowerCase() === "opngw") {
    return (
      <div className={cn("flex h-8 items-center", className)}>
        <OpngwLogo className="h-[22px] w-[124px]" />
      </div>
    )
  }
  return (
    <div className={cn("flex h-8 items-center gap-2.5", className)}>
      <OpngwIcon />
      <span className="truncate text-sm font-semibold tracking-tight">
        {name}
      </span>
    </div>
  )
}
