import { PasswordInput } from "@/components/password-input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/** Label, input and hint. */
export function TextField({
  name,
  label,
  hint,
  labelAction,
  type,
  ...props
}: {
  name: string
  label: string
  hint?: string
  labelAction?: React.ReactNode
} & React.ComponentProps<typeof Input>) {
  const id = props.id ?? name
  const describedBy = hint ? `${id}-hint` : undefined
  return (
    <Field className="gap-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <FieldLabel htmlFor={id} className="text-[0.8125rem] font-medium">
          {label}
        </FieldLabel>
        {labelAction}
      </div>
      {type === "password" ? (
        <PasswordInput
          id={id}
          name={name}
          aria-describedby={describedBy}
          {...props}
        />
      ) : (
        <Input
          id={id}
          name={name}
          type={type}
          aria-describedby={describedBy}
          {...props}
        />
      )}
      {hint && (
        <FieldDescription id={`${id}-hint`} className="text-xs">
          {hint}
        </FieldDescription>
      )}
    </Field>
  )
}
