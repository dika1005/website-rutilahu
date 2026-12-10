export type PublicCount = number | "<5";
export type ProgramCounts<T = number> = { total_rtlh: T; kuota: T; realisasi: T };
export type DistrictCounts<T = number> = ProgramCounts<T> & { kecamatan: string };
export type PublicPeriod = { tahun?: number };
export type PublicationIdentity = { publication_id: number; tahun: number; is_dummy: boolean };
export type PublicSummary = PublicationIdentity & ProgramCounts<PublicCount>;
export type PublicDistrictStats = PublicationIdentity & { per_kecamatan: DistrictCounts<PublicCount>[] };
export type ProgramInfo = {
  judul: string;
  bobot: { struktur: number; non_struktur: number; kecukupan_ruang: number };
  rumus: string;
  keterangan: string;
  syarat: string[];
  alur: string[];
  fitur_survei: string[];
  catatan: string;
};
