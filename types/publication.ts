import type { DistrictCounts, ProgramCounts, PublicCount } from "./public";

export type PublicationStatus = "DRAFT" | "DISETUJUI" | "DITARIK";
export type PublicationSnapshot = {
  summary: ProgramCounts<PublicCount>;
  perKecamatan: DistrictCounts<PublicCount>[];
  cakupan: "Kabupaten Kuningan";
};
export type Publication = {
  id: number;
  datasetId: number;
  tahun: number;
  tahunAktif: number | null;
  data: PublicationSnapshot;
  isDummy: boolean;
  status: PublicationStatus;
  disetujuiOlehId: number | null;
  disetujuiPada: string | null;
  ditarikOlehId: number | null;
  ditarikPada: string | null;
  createdAt: string;
};
export type DraftFilters = { dataset_id?: number };
export type CreateDraftInput = { dataset_id: number };
export type PublicationDataset = { id: number; nama: string; tahun: number; isDummy: boolean };
export type PublicationOverview = { publications: Publication[]; datasets: PublicationDataset[] };
