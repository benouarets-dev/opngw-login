"use client"

import { EyeIcon, EyeOffIcon } from "lucide-react"
import * as React from "react"

import { Input } from "@/components/ui/input"
import { useI18n } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"

/** Password input with a Clerk-style inline visibility toggle. */
export function PasswordInput({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "type">) {
  const { t } = useI18n()
  const [visible, setVisible] = React.useState(false)
  return (
    <div className="relative flex items-center">
      <Input
        type={visible ? "text" : "password"}
        className={cn("pr-10", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={t(visible ? "password.hide" : "password.show")}
        aria-pressed={visible}
        className="absolute right-2 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        {visible ? (
          <EyeOffIcon className="size-4" aria-hidden="true" />
        ) : (
          <EyeIcon className="size-4" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
