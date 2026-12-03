import { PasswordInput } from "@/components/auth/password-input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/**
 * A labelled input for Server Action forms (plain inputs, read from FormData). `type="password"`
 * adds the show/hide button; `labelAction` sits on the right of the label (forgot link).
 */
export function TextField({
  name,
  label,
  description,
  labelAction,
  id,
  type,
  ...input
}: Omit<React.ComponentProps<typeof Input>, "name"> & {
  name: string
  label: React.ReactNode
  description?: React.ReactNode
  labelAction?: React.ReactNode
}) {
  const fieldId = id ?? name
  const hint = description ? `${fieldId}-hint` : undefined
  const props = { id: fieldId, name, "aria-describedby": hint, ...input }
  return (
    <Field>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
        {labelAction}
      </div>
      {type === "password" ? (
        <PasswordInput {...props} />
      ) : (
        <Input type={type} {...props} />
      )}
      {description && (
        <FieldDescription id={hint}>{description}</FieldDescription>
      )}
    </Field>
  )
}

/** A field for password managers: the account the new password belongs to. */
export function UsernameField({ email }: { email: string }) {
  return (
    <input
      type="email"
      name="username"
      autoComplete="username"
      value={email}
      readOnly
      hidden
    />
  )
}
