import type { PaginationParams } from "./api";
export type DatasetStatus = "DIUNGGAH" | "MENUNGGU" | "DIPROSES" | "SELESAI" | "GAGAL";
export type DatasetFilters = PaginationParams & { status?: DatasetStatus };
export type DatasetValidation = {
  errors: { row: number; field: string; message: string }[];
  warnings: string[];
  truncated: boolean;
};
export type Dataset = {
  id: number;
  nama: string;
  tahun: number;
  status: DatasetStatus;
  isDummy: boolean;
  jumlahBaris: number;
  jumlahBarisValid: number;
  jumlahBarisInvalid: number;
  laporanValidasi: DatasetValidation | null;
  createdAt: string;
  antrePada: string | null;
  prosesDimulaiPada: string | null;
  prosesSelesaiPada: string | null;
  pesanProses: string | null;
  percobaanProses: number;
};
export type UploadDatasetInput = {
  file: File;
  nama: string;
  tahun: number;
  kecamatan: string;
  desa: string;
  is_dummy: boolean;
};
export type ProcessDatasetResult = { id: number; status: DatasetStatus };
export type DatasetOverview = {
  recent: Dataset[];
  total: number;
  completed: number;
  inProgress: number;
  latestCompleted: Dataset | null;
};
