import { ChevronDownIcon } from "lucide-react"

/**
 * A rarely needed way in, collapsed below the main ones. A native <details> (not a JavaScript
 * collapsible), so it opens without JavaScript too.
 */
export function RecoveryDisclosure({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <details className="group">
      <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-1 rounded-md text-xs text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDownIcon className="size-3.5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 rounded-lg border bg-muted/40 p-4">{children}</div>
    </details>
  )
}
