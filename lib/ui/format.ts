import type { PublicCount } from "@/types/public";
export const formatNumber = (value: PublicCount | null | undefined) => value == null ? "Belum tersedia" : typeof value === "number" ? value.toLocaleString("id-ID") : value;
export const formatScore = (value: number | null) => value == null ? "Belum tersedia" : value.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const categoryOptions = ["baik", "ringan", "sedang", "berat"].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
export const formatDate = (date: string) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" }).format(new Date(date));
export const formatDateTime = (date: string) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(date));
