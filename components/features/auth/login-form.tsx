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
      const response = await login.mutateAsync(values);
      toast.success("Login berhasil.");
      router.replace(response.data.user.role === "ADMIN" ? "/dashboard/publikasi" : "/dashboard/rumah");
    } catch (error) {
      if (error instanceof ApiError && error.details.length) for (const detail of error.details) form.setError(detail.field as keyof LoginValues, { message: detail.message });
      else toast.error(getErrorMessage(error));
    }
  });
  return <main className="flex min-h-dvh flex-col"><header className="border-b"><div className="public-width flex items-center justify-between"><Brand /><ThemeToggle /></div></header><div className="public-width flex flex-1 items-center justify-center py-12"><Card className="w-full max-w-md"><CardHeader><CardTitle className="text-2xl">Masuk</CardTitle><CardDescription>Gunakan akun petugas atau admin dinas.</CardDescription></CardHeader><CardContent><form onSubmit={submit} noValidate><FieldGroup>
    <TextField id="email" label="Email" type="email" autoComplete="username" placeholder="nama@kuningan.go.id" {...form.register("email")} error={form.formState.errors.email?.message} />
    <TextField id="password" label="Password" type="password" autoComplete="current-password" placeholder="Masukkan password" {...form.register("password")} error={form.formState.errors.password?.message} />
    <SubmitButton pending={login.isPending} className="w-full">Masuk</SubmitButton>
  </FieldGroup></form></CardContent></Card></div></main>;
}
