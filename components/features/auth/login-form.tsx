"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/shared/form-field";
import { PasswordField } from "@/components/shared/password-field";
import { LoginShell } from "./login-shell";
import { SubmitButton } from "@/components/shared/submit-button";
import { useCurrentUser, useLogin } from "@/hooks/api/use-auth";
import { ApiError, getErrorMessage } from "@/lib/api/error";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

const loginSchema = z.object({ email: z.string().trim().toLowerCase().max(150).pipe(z.email("Email tidak valid.")), password: z.string().min(1, "Password wajib diisi.").max(1024, "Password terlalu panjang.") });
type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const user = useCurrentUser();
  const login = useLogin();
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  useEffect(() => { if (user.data?.data) router.replace("/dashboard"); }, [router, user.data]);
  const submit = form.handleSubmit(async values => {
    try {
      await login.mutateAsync(values);
      toast.success("Login berhasil.");
      router.replace("/dashboard");
    } catch (error) {
      if (error instanceof ApiError && error.details.length) for (const detail of error.details) form.setError(detail.field as keyof LoginValues, { message: detail.message });
      else toast.error(getErrorMessage(error));
    }
  });
  return <LoginShell>
        <div className="mb-9 flex flex-col gap-3">
          <h1 id="login-title" className="text-4xl">Selamat datang</h1>
          <p className="text-sm text-muted-foreground">Masuk dengan akun dinas Anda.</p>
        </div>
        <form onSubmit={submit} noValidate><FieldGroup>
          <TextField id="email" label="Email" type="email" autoComplete="username" placeholder="nama@kuningan.go.id" className="min-h-12" {...form.register("email")} error={form.formState.errors.email?.message} />
          <PasswordField id="password" autoComplete="current-password" placeholder="Masukkan password" {...form.register("password")} error={form.formState.errors.password?.message} />
          <SubmitButton pending={login.isPending} className="mt-2 min-h-12 w-full justify-between">
            <span>{login.isPending ? "Sedang masuk…" : "Masuk ke dashboard"}</span><ArrowRight aria-hidden data-icon="inline-end" />
          </SubmitButton>
        </FieldGroup></form>
  </LoginShell>;
}
