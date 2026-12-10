import type { Dataset, DatasetStatus } from "@/types/dataset";

export const datasetStatusLabels: Record<DatasetStatus, string> = {
  DIUNGGAH: "Sudah divalidasi",
  MENUNGGU: "Dalam antrean",
  DIPROSES: "Sedang diproses",
  SELESAI: "Selesai",
  GAGAL: "Proses gagal",
};
export const datasetUploadHref = (id: number) => `/dashboard/unggah?dataset_id=${id}#hasil-validasi`;
export const datasetHousesHref = (id: number) => `/dashboard/rumah?dataset_id=${id}`;
export function parseDatasetId(value: string | null) {
  const id = Number(value);
  return /^[1-9]\d*$/.test(value ?? "") && Number.isSafeInteger(id) && id <= 2147483647 ? id : null;
}
export function canProcessDataset(dataset: Dataset) {
  return ["DIUNGGAH", "GAGAL"].includes(dataset.status) && dataset.jumlahBarisValid > 0 && dataset.jumlahBarisInvalid === 0;
}
