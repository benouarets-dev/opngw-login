"use client"

import {
  ChevronsUpDownIcon,
  DatabaseIcon,
  PencilIcon,
  PlusIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UserIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type AccountTabId = "profile" | "security" | "data"

const TAB_ICONS: Record<
  AccountTabId,
  React.ComponentType<{ className?: string }>
> = {
  profile: UserIcon,
  security: ShieldCheckIcon,
  data: DatabaseIcon,
}

/** Sidebar user profile trigger with a clean popover dropdown for sign-out. */
function ProfileMenu({
  user,
  signOutSlot,
}: {
  user: { displayName: string; email: string; initials: string }
  signOutSlot: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-border/85 bg-popover p-1.5 text-popover-foreground shadow-[0_14px_34px_-8px_rgba(0,0,0,0.18)] md:top-auto md:bottom-full md:mt-0 md:mb-2 dark:border-white/[0.1] dark:shadow-[0_18px_40px_-8px_rgba(0,0,0,0.65)]"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-xs font-semibold text-foreground">
              {user.displayName}
            </p>
            <p className="mt-0.5 text-[0.7rem] break-all text-muted-foreground">
              {user.email}
            </p>
          </div>
          <div className="my-1 h-px bg-border/70 dark:bg-white/[0.08]" />
          <div>{signOutSlot}</div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors outline-none hover:bg-muted/80 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/[0.06]",
          open && "bg-muted/80 dark:bg-white/[0.06]"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-link ring-1 ring-primary/20"
          >
            {user.initials}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-xs font-medium text-foreground">
              {user.displayName}
            </span>
            <span className="truncate text-[0.7rem] text-muted-foreground">
              {user.email}
            </span>
          </div>
        </div>
        <ChevronsUpDownIcon
          aria-hidden="true"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
      </button>
    </div>
  )
}

/** Clerk-inspired two-column Account portal with sidebar navigation and profile dropdown. */
export function AccountPortal({
  header,
  user,
  signOutSlot,
  banner,
  tabs,
  defaultTab = "profile",
}: {
  header: React.ReactNode
  user: { displayName: string; email: string; initials: string }
  signOutSlot: React.ReactNode
  banner?: React.ReactNode
  tabs: {
    id: AccountTabId
    label: string
    heading: string
    badge?: number
    content: React.ReactNode
  }[]
  defaultTab?: AccountTabId
}) {
  const [active, setActive] = React.useState<AccountTabId>(defaultTab)
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0]

  return (
    <div className="grid min-h-[560px] grid-cols-1 md:grid-cols-[248px_1fr]">
      <aside className="flex flex-col justify-between gap-6 border-b border-border/70 bg-muted/40 p-5 md:border-r md:border-b-0 md:p-6 dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="flex flex-col gap-6">
          {header}
          <nav
            aria-label="Account sections"
            className="flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0"
          >
            {tabs.map((tab) => {
              const Icon = TAB_ICONS[tab.id]
              const isActive = tab.id === current.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActive(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-[0.8125rem] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-border/75 dark:bg-white/[0.08] dark:ring-white/[0.1]"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground dark:hover:bg-white/[0.04]"
                  )}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive ? "text-foreground" : "text-muted-foreground"
                      )}
                    />
                    <span>{tab.label}</span>
                  </span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <Badge
                      variant="secondary"
                      className="h-4.5 min-w-4.5 px-1.5 text-[0.6875rem]"
                    >
                      {tab.badge}
                    </Badge>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        <ProfileMenu user={user} signOutSlot={signOutSlot} />
      </aside>

      <div className="flex min-w-0 flex-col bg-card p-6 sm:p-8">
        <div className="border-b border-border/70 pb-4 dark:border-white/[0.08]">
          <h2 className="text-base font-semibold tracking-[-0.015em] text-card-foreground">
            {current.heading}
          </h2>
        </div>
        {banner && <div className="mt-5">{banner}</div>}
        <div className="mt-5 flex flex-col gap-4">{current.content}</div>
      </div>
    </div>
  )
}

const DRAWER_ICONS = {
  edit: PencilIcon,
  add: PlusIcon,
  danger: Trash2Icon,
} as const

/**
 * Structured setting card: identity/status on the left, trigger button cleanly right-aligned on the
 * same row, and optional expandable inline form panel directly below.
 */
export function SettingCard({
  title,
  description,
  icon,
  status,
  action,
  drawer,
  tone = "default",
  children,
}: {
  title: string
  description?: string
  icon?: React.ReactNode
  status?: React.ReactNode
  /** Static action element (e.g. download link or one-click form) aligned right on the header row. */
  action?: React.ReactNode
  /** Expandable inline form toggled by a right-aligned button on the header row. */
  drawer?: {
    triggerLabel: string
    panelTitle?: string
    icon?: keyof typeof DRAWER_ICONS
    variant?: "outline" | "destructive" | "ghost"
    defaultOpen?: boolean
    closeLabel: string
    content: React.ReactNode
  }
  tone?: "default" | "danger"
  children?: React.ReactNode
}) {
  const [open, setOpen] = React.useState(drawer?.defaultOpen ?? false)
  const DrawerIcon = drawer ? DRAWER_ICONS[drawer.icon ?? "edit"] : null

  return (
    <section
      className={cn(
        "rounded-xl border p-4 sm:p-5",
        tone === "danger"
          ? "border-destructive/30 bg-destructive/[0.03]"
          : "border-border/80 bg-muted/20 dark:border-white/[0.08] dark:bg-white/[0.02]"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {icon && (
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg border bg-card",
                tone === "danger"
                  ? "border-destructive/25 text-destructive"
                  : "border-border/75 text-muted-foreground dark:border-white/[0.08]"
              )}
            >
              {icon}
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-medium text-foreground">{title}</h3>
              {status}
            </div>
            {description && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>

        {action && <div className="shrink-0">{action}</div>}
        {drawer && !open && DrawerIcon && (
          <Button
            type="button"
            variant={drawer.variant ?? "outline"}
            size="sm"
            onClick={() => setOpen(true)}
            className="h-8 shrink-0 gap-1.5 px-3 text-xs font-medium"
          >
            <DrawerIcon className="size-3.5" aria-hidden="true" />
            {drawer.triggerLabel}
          </Button>
        )}
      </div>

      {children && <div className="mt-4">{children}</div>}

      {drawer && open && (
        <div
          className={cn(
            "mt-4 rounded-xl border bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
            drawer.variant === "destructive"
              ? "border-destructive/30"
              : "border-border/80 dark:border-white/[0.08]"
          )}
        >
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              {drawer.panelTitle ?? drawer.triggerLabel}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setOpen(false)}
              aria-label={drawer.closeLabel}
              className="text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
          {drawer.content}
        </div>
      )}
    </section>
  )
}
