"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { useCurrentUser, useLogin } from "@/hooks/api/use-auth";
import { ApiError, getErrorMessage } from "@/lib/api/error";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

const loginSchema = z.object({ email: z.email("Email tidak valid."), password: z.string().min(1, "Password wajib diisi.") });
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
  return <main className="flex min-h-dvh flex-col">
    <header className="border-b bg-background/90"><div className="public-width flex min-h-20 items-center justify-between"><Brand /><div className="flex items-center gap-3"><Link href="/" className="hidden min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground sm:flex">Beranda</Link><ThemeToggle /></div></div></header>
    <div className="public-width flex flex-1 items-center justify-center py-10 sm:py-16">
      <section aria-labelledby="login-title" className="paper-panel w-full max-w-md rounded-xl border p-6 sm:p-9">
        <div className="mb-8 flex flex-col gap-2">
          <h1 id="login-title" className="text-3xl">Masuk</h1>
          <p className="text-sm text-muted-foreground">Gunakan akun dinas untuk melanjutkan.</p>
        </div>
        <form onSubmit={submit} noValidate><FieldGroup>
          <TextField id="email" label="Email" type="email" autoComplete="username" placeholder="nama@kuningan.go.id" {...form.register("email")} error={form.formState.errors.email?.message} />
          <TextField id="password" label="Password" type="password" autoComplete="current-password" placeholder="Masukkan password" {...form.register("password")} error={form.formState.errors.password?.message} />
          <SubmitButton pending={login.isPending} className="group w-full justify-between bg-primary px-4 font-semibold shadow-sm transition duration-200 hover:-translate-y-px hover:bg-primary/90 hover:shadow-md focus-visible:ring-2 focus-visible:ring-gold-ink/40">
            <span>Masuk</span><ArrowRight aria-hidden data-icon="inline-end" className="transition-transform duration-200 group-hover/button:translate-x-0.5" />
          </SubmitButton>
        </FieldGroup></form>
      </section>
    </div>
  </main>;
}
