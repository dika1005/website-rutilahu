import type { ComponentProps, ReactNode } from "react";
import { Field, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type FieldProps = { id: string; label: string; error?: string; description?: string };
export function FormField({ id, label, error, description, children }: FieldProps & { children: ReactNode }) {
  return <Field data-invalid={!!error}><FieldLabel htmlFor={id}>{label}</FieldLabel>{children}
    {description && <FieldDescription id={`${id}-hint`}>{description}</FieldDescription>}
    {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
  </Field>;
}
export function TextField({ label, error, description, ...props }: FieldProps & ComponentProps<typeof Input>) {
  return <FormField id={props.id} label={label} error={error} description={description}><Input {...props} aria-invalid={!!error} aria-describedby={error ? `${props.id}-error` : description ? `${props.id}-hint` : undefined} /></FormField>;
}
export function SelectField({ id, label, error, description, value, onChange, options, placeholder = "Pilih", disabled }: FieldProps & {
  value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; placeholder?: string; disabled?: boolean;
}) {
  return <FormField id={id} label={label} error={error} description={description}><Select value={value} onValueChange={onChange} disabled={disabled}>
    <SelectTrigger id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : description ? `${id}-hint` : undefined}><SelectValue placeholder={placeholder} /></SelectTrigger>
    <SelectContent><SelectGroup>{options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectGroup></SelectContent>
  </Select></FormField>;
}
