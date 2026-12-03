"use client"

import { LogOutIcon } from "lucide-react"
import * as React from "react"

import { signOut } from "@/app/actions"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useI18n } from "@/lib/i18n/client"

/** Avatar with name and address; the menu signs out (Base UI handles outside clicks and Escape). */
export function UserMenu({
  name,
  email,
  initials,
}: {
  name: string
  email: string
  initials: string
}) {
  const { t } = useI18n()
  const form = React.useRef<HTMLFormElement>(null)
  const [, run] = React.useActionState(signOut, undefined)
  return (
    <>
      <form ref={form} action={run} hidden />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="lg"
              aria-label={t("account.menu")}
              className="gap-2 px-1.5"
            />
          }
        >
          <Avatar size="sm">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-40 truncate sm:inline">{name}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex flex-col gap-0.5">
              <span className="truncate font-medium text-foreground">
                {name}
              </span>
              <span className="truncate text-xs font-normal">{email}</span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => form.current?.requestSubmit()}
          >
            <LogOutIcon />
            {t("account.endSession")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
