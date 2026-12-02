"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

/** Light or dark as the device is set, unless the brand fixes it. */
export function ThemeProvider(
  props: React.ComponentProps<typeof NextThemesProvider>
) {
  return (
    <NextThemesProvider
      attribute={["class", "data-mode"]}
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    />
  )
}
