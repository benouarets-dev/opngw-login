"use client"

import { AlertCircleIcon, RotateCwIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/lib/i18n/client"

/** A page failed to render (API down mid-request): explain and offer a retry. */
export default function PageError({ retry }: { retry: () => void }) {
  const { t } = useI18n()
  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl font-semibold tracking-tight">
            {t("error.title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{t("shell.failed")}</AlertDescription>
          </Alert>
          <Button size="lg" className="w-full" onClick={() => retry()}>
            <RotateCwIcon data-icon="inline-start" />
            {t("shell.retry")}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
