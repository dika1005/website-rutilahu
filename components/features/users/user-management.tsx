"use client";
import { useState } from "react";
import { Pencil, Plus, UserX } from "lucide-react";
import { useForm } from "react-hook-form";
import { useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { SelectField, TextField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { Pagination } from "@/components/shared/pagination";
import { useCreateUser, useDeactivateUser, useUpdateUser, useUsers } from "@/hooks/api/use-users";
import { getErrorMessage } from "@/lib/api/error";
import type { User } from "@/types/user";
import { toast } from "sonner";

const schema = z.object({ nama: z.string().trim().min(1, "Nama wajib diisi.").max(100), email: z.email("Email tidak valid."), password: z.string().min(12, "Password minimal 12 karakter.").max(128), role: z.enum(["PETUGAS", "ADMIN"]) });
const editSchema = schema.extend({ password: z.union([z.literal(""), schema.shape.password]) });
type Values = z.infer<typeof schema>;
const roleOptions = [{ value: "PETUGAS", label: "Petugas dinas" }, { value: "ADMIN", label: "Admin / kepala" }];

export function UserManagement() {
  const [page, setPage] = useState(1); const [editing, setEditing] = useState<User | null>(null); const [creating, setCreating] = useState(false); const [deactivating, setDeactivating] = useState<User | null>(null);
  const query = useUsers({ page, limit: 20 }); const create = useCreateUser(); const update = useUpdateUser(); const deactivate = useDeactivateUser();
  const form = useForm<Values>({ resolver: zodResolver(editing ? editSchema : schema), defaultValues: { nama: "", email: "", password: "", role: "PETUGAS" } });
  const selectedRole = useWatch({ control: form.control, name: "role" });
  const openCreate = () => { form.reset({ nama: "", email: "", password: "", role: "PETUGAS" }); setCreating(true); setEditing(null); };
  const openEdit = (user: User) => { form.reset({ nama: user.nama, email: user.email, password: "", role: user.role }); setEditing(user); setCreating(false); };
  const close = () => { setCreating(false); setEditing(null); form.reset(); };
  const submit = form.handleSubmit(async values => { try { if (editing) { const { password, ...rest } = values; await update.mutateAsync({ id: editing.id, input: { ...rest, ...(password ? { password } : {}) } }); toast.success("Akun diperbarui."); } else { await create.mutateAsync(values); toast.success("Akun ditambahkan."); } close(); } catch (error) { toast.error(getErrorMessage(error)); } });
  const confirmDeactivate = async () => { if (!deactivating) return; try { await deactivate.mutateAsync(deactivating.id); toast.success("Akun dinonaktifkan."); setDeactivating(null); } catch (error) { toast.error(getErrorMessage(error)); } };
  return <div className="page-stack"><PageHeading title="Kelola akun" description="Atur akun yang dapat mengakses dashboard internal." action={<Button onClick={openCreate}><Plus aria-hidden data-icon="inline-start" />Tambah akun</Button>} />
    {query.isPending ? <DataLoading /> : query.isError ? <DataError error={query.error} retry={() => void query.refetch()} /> : !(query.data?.data.length) ? <DataEmpty description="Belum ada pengguna pada daftar ini." action={<Button onClick={openCreate}><Plus aria-hidden data-icon="inline-start" />Tambah akun</Button>} /> : <Card><CardHeader><CardTitle>Pengguna aktif dan nonaktif</CardTitle></CardHeader><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Daftar pengguna</caption><thead className="bg-muted/50"><tr><th className="px-5 py-3 text-left">Nama</th><th className="px-5 py-3 text-left">Email</th><th className="px-5 py-3 text-left">Role</th><th className="px-5 py-3 text-left">Status</th><th className="px-5 py-3 text-right">Aksi</th></tr></thead><tbody>{query.data.data.map(user => <tr key={user.id} className="border-t"><th scope="row" className="px-5 py-4 text-left font-medium">{user.nama}</th><td className="px-5 py-4">{user.email}</td><td className="px-5 py-4">{user.role === "ADMIN" ? "Admin" : "Petugas"}</td><td className="px-5 py-4">{user.aktif ? "Aktif" : "Nonaktif"}</td><td className="px-5 py-4"><div className="flex justify-end gap-2"><Button variant="outline" size="icon-sm" onClick={() => openEdit(user)} aria-label={`Ubah ${user.nama}`}><Pencil aria-hidden /></Button>{user.aktif && <Button variant="destructive" size="icon-sm" onClick={() => setDeactivating(user)} aria-label={`Nonaktifkan ${user.nama}`}><UserX aria-hidden /></Button>}</div></td></tr>)}</tbody></table></div><div className="px-5 pb-5"><Pagination meta={query.data.meta} onChange={setPage} pending={query.isFetching} /></div></CardContent></Card>}
    <Dialog open={creating || editing !== null} onOpenChange={open => { if (!open) close(); }}><DialogContent><DialogHeader><DialogTitle>{editing ? "Ubah akun" : "Tambah akun"}</DialogTitle><DialogDescription>Password baru minimal 12 karakter.</DialogDescription></DialogHeader><form onSubmit={submit} noValidate><FieldGroup><TextField id="nama" label="Nama" {...form.register("nama")} error={form.formState.errors.nama?.message} /><TextField id="email" label="Email" type="email" autoComplete="email" {...form.register("email")} error={form.formState.errors.email?.message} /><TextField id="password" label={editing ? "Password baru" : "Password"} type="password" autoComplete="new-password" {...form.register("password")} error={form.formState.errors.password?.message} /><SelectField id="role" label="Role" value={selectedRole} onChange={value => form.setValue("role", value as Values["role"])} options={roleOptions} /></FieldGroup><DialogFooter><Button type="button" variant="outline" onClick={close}>Batal</Button><SubmitButton pending={create.isPending || update.isPending}>{editing ? "Simpan" : "Tambah akun"}</SubmitButton></DialogFooter></form></DialogContent></Dialog>
    <Dialog open={deactivating !== null} onOpenChange={open => { if (!open) setDeactivating(null); }}><DialogContent><DialogHeader><DialogTitle>Nonaktifkan akun?</DialogTitle><DialogDescription>{deactivating?.nama} tidak dapat masuk lagi setelah dinonaktifkan.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setDeactivating(null)}>Batal</Button><Button variant="destructive" onClick={confirmDeactivate} disabled={deactivate.isPending}>Nonaktifkan</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}
