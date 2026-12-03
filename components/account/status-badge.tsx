import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

/** A status with a leading dot: success (on, verified) or neutral (off). */
export function StatusBadge({
  tone,
  children,
}: {
  tone: "success" | "neutral"
  children: React.ReactNode
}) {
  return (
    <Badge variant="outline" className="gap-1.5 font-normal">
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          tone === "success" ? "bg-success" : "bg-muted-foreground/50"
        )}
      />
      {children}
    </Badge>
  )
}
