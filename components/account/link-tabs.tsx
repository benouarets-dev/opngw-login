import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** Tabs whose state is the URL (`?tab=`): links, not buttons; a reload keeps the tab. */
export function LinkTabs({
  value,
  label,
  tabs,
}: {
  value: string
  label: string
  tabs: {
    value: string
    label: React.ReactNode
    href: string
    badge?: number
  }[]
}) {
  return (
    <Tabs value={value}>
      <TabsList
        variant="line"
        aria-label={label}
        className="w-full justify-start overflow-x-auto border-b"
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="flex-none"
            nativeButton={false}
            render={<a href={tab.href} />}
          >
            {tab.label}
            {tab.badge ? (
              <Badge variant="secondary" className="tabular-nums">
                {tab.badge}
              </Badge>
            ) : null}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
