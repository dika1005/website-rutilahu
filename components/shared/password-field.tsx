"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

export function PasswordField({ label = "Password", error, id, ...props }: ComponentProps<typeof InputGroupInput> & { id: string; label?: string; error?: string }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return <FormField id={id} label={label} error={error}>
    <InputGroup className="min-h-12">
      <InputGroupInput {...props} id={id} type={visible ? "text" : "password"} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-sm" aria-label={visible ? "Sembunyikan password" : "Tampilkan password"} aria-pressed={visible} onClick={() => setVisible(value => !value)}>
          <Icon aria-hidden />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  </FormField>;
}
