"use client";

import { useCurrentUser } from "@/hooks/api/use-auth";
import { DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { AdminOverview } from "./admin-overview";
import { StaffOverview } from "./staff-overview";
import { DashboardShortcuts } from "./dashboard-summary";

export function DashboardHome() {
  const current = useCurrentUser();
  if (current.isPending) return <DataLoading />;
  if (current.isError) return <DataError error={current.error} retry={() => void current.refetch()} />;
  const user = current.data.data;

  return <div className="page-stack">
    <PageHeading title="Dashboard" description={`Selamat datang, ${user.nama}. ${user.role === "ADMIN" ? "Tinjau angka program dan kelola publikasi hari ini." : "Pantau data survei dan lanjutkan peninjauan rumah."}`} />
    <DashboardShortcuts role={user.role} />
    {user.role === "ADMIN" ? <AdminOverview /> : <StaffOverview />}
  </div>;
}
