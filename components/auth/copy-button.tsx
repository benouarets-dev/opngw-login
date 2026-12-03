"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n/client"

/** Copies a value (codes, links, keys) and confirms with a check and a toast. */
export function CopyButton({
  value,
  label,
}: {
  value: string
  label?: string
}) {
  const { t } = useI18n()
  const [done, setDone] = React.useState(false)
  const name = label ?? t("common.copy")
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={name}
      title={name}
      onClick={async () => {
        await navigator.clipboard.writeText(value)
        setDone(true)
        toast.success(t("common.copied"))
        setTimeout(() => setDone(false), 1500)
      }}
    >
      {done ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}
