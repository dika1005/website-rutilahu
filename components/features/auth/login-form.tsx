"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { useCurrentUser, useLogin } from "@/hooks/api/use-auth";
import { ApiError, getErrorMessage } from "@/lib/api/error";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { toast } from "sonner";
import Link from "next/link";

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
    <header className="border-b bg-background/70"><div className="public-width flex min-h-20 items-center justify-between"><Brand /><ThemeToggle /></div></header>
    <div className="public-width grid flex-1 gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(24rem,.8fr)] lg:items-center lg:gap-16 lg:py-16">
      <section className="paper-panel flex min-h-72 flex-col justify-between gap-10 rounded-xl border p-6 sm:p-10 lg:min-h-[30rem] lg:p-12">
        <div className="flex flex-col gap-5">
          <h1 className="max-w-3xl text-4xl leading-tight sm:text-5xl">Ruang kerja petugas dan pengelola program</h1>
          <p className="max-w-2xl leading-7 text-muted-foreground">Unggah data survei, tinjau urutan prioritas, dan kelola angka yang disetujui untuk informasi publik.</p>
        </div>
        <Link href="/informasi" className="flex min-h-11 w-fit items-center text-sm font-medium text-gold-ink underline decoration-primary/60 underline-offset-4 hover:decoration-gold-ink">Baca informasi program</Link>
      </section>
      <Card className="w-full">
        <CardHeader><CardTitle className="text-2xl">Masuk</CardTitle><CardDescription>Gunakan akun petugas atau admin dinas.</CardDescription></CardHeader>
        <CardContent><form onSubmit={submit} noValidate><FieldGroup>
          <TextField id="email" label="Email" type="email" autoComplete="username" placeholder="nama@kuningan.go.id" {...form.register("email")} error={form.formState.errors.email?.message} />
          <TextField id="password" label="Password" type="password" autoComplete="current-password" placeholder="Masukkan password" {...form.register("password")} error={form.formState.errors.password?.message} />
          <SubmitButton pending={login.isPending} className="w-full">Masuk</SubmitButton>
        </FieldGroup></form></CardContent>
      </Card>
    </div>
  </main>;
}
