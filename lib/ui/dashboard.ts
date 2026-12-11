import { ChartNoAxesCombined, FileClock, FileSpreadsheet, House, LayoutDashboard, ShieldCheck, Users } from "lucide-react";
import type { Role } from "@/types/auth";

const home = { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, description: "Ringkasan pekerjaan dan aktivitas terbaru." };
const adminItems = [
  home,
  { href: "/dashboard/statistik", label: "Statistik program", icon: ChartNoAxesCombined, description: "Kelola angka RTLH, kuota, dan realisasi per tahun." },
  { href: "/dashboard/publikasi", label: "Publikasi", icon: ShieldCheck, description: "Tinjau draft dan atur angka yang tampil di publik." },
  { href: "/dashboard/akun", label: "Kelola akun", icon: Users, description: "Kelola akses admin dan petugas dinas." },
];
const staffItems = [
  home,
  { href: "/dashboard/unggah", label: "Unggah data", icon: FileSpreadsheet, description: "Unggah Excel dan periksa hasil validasi." },
  { href: "/dashboard/dataset", label: "Riwayat dataset", icon: FileClock, description: "Pantau status dan lanjutkan proses unggahan." },
  { href: "/dashboard/rumah", label: "Urutan rumah", icon: House, description: "Tinjau hasil penilaian dan catat koreksi rumah." },
];

export const getDashboardItems = (role: Role) => role === "ADMIN" ? adminItems : staffItems;
export const dashboardTitles = Object.fromEntries([...adminItems, ...staffItems].map(item => [item.href, item.label]));
export const canAccessDashboardPath = (role: Role, pathname: string) => getDashboardItems(role).some(item => item.href === pathname);
