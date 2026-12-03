import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

/** The six digits of an authenticator app (RFC 6238), submitted as `name`. */
export function CodeField({
  name = "code",
  id = "code",
  label,
  autoFocus,
}: {
  name?: string
  id?: string
  label: string
  autoFocus?: boolean
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputOTP
        id={id}
        name={name}
        maxLength={6}
        pattern="^\d+$"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        required
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    </Field>
  )
}
