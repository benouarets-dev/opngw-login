"use client"

import { EyeIcon, EyeOffIcon } from "lucide-react"
import * as React from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useI18n } from "@/lib/i18n/client"

/** A password input with a button that shows or hides what was typed. */
export function PasswordInput(
  props: Omit<React.ComponentProps<typeof InputGroupInput>, "type">
) {
  const { t } = useI18n()
  const [visible, setVisible] = React.useState(false)
  const label = visible ? t("password.hide") : t("password.show")
  return (
    <InputGroup>
      <InputGroupInput type={visible ? "text" : "password"} {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={label}
          title={label}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
