import type { DistrictCounts, ProgramCounts } from "./public";

export type SaveProgramStatisticsInput = ProgramCounts & {
  sumber: string;
  is_dummy: boolean;
  per_kecamatan: DistrictCounts[];
};
export type ProgramStatistics = {
  id: number;
  tahun: number;
  totalRtlh: number;
  kuota: number;
  realisasi: number;
  perKecamatan: DistrictCounts[];
  sumber: string | null;
  isDummy: boolean;
  diperbaruiOlehId: number;
  createdAt: string;
  updatedAt: string;
};
