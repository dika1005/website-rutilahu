import type { ComponentProps } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
export function SubmitButton({ pending, children, disabled, ...props }: ComponentProps<typeof Button> & { pending: boolean }) {
  return <Button type="submit" {...props} disabled={disabled || pending} aria-busy={pending}>{pending && <LoaderCircle aria-hidden className="animate-spin" data-icon="inline-start" />}{children}</Button>;
}
