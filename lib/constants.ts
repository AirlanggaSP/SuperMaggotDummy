export const JENIS_LIMBAH = {
  ORGANIK_SAYURAN: "organik_sayuran",
  ORGANIK_NASI: "organik_nasi",
  ORGANIK_TEPUNG: "organik_tepung",
  ORGANIK_CAMPURAN: "organik_campuran",
} as const;
export type JenisLimbah = (typeof JENIS_LIMBAH)[keyof typeof JENIS_LIMBAH];
export const JENIS_LIMBAH_VALUES: JenisLimbah[] = Object.values(JENIS_LIMBAH);

export const JENIS_LIMBAH_LABEL: Record<JenisLimbah, string> = {
  [JENIS_LIMBAH.ORGANIK_SAYURAN]: "Sisa Sayuran & Buah",
  [JENIS_LIMBAH.ORGANIK_NASI]: "Sisa Nasi",
  [JENIS_LIMBAH.ORGANIK_TEPUNG]: "Sisa Tepung/Roti",
  [JENIS_LIMBAH.ORGANIK_CAMPURAN]: "Sisa Makanan Campuran",
};

export const STATUS_SETORAN = {
  MENUNGGU: "menunggu",
  DIKONFIRMASI: "dikonfirmasi",
  DIAMBIL: "diambil",
} as const;
export type StatusSetoran = (typeof STATUS_SETORAN)[keyof typeof STATUS_SETORAN];
export const STATUS_SETORAN_VALUES: StatusSetoran[] = Object.values(STATUS_SETORAN);

export const STATUS_SETORAN_LABEL: Record<StatusSetoran, string> = {
  [STATUS_SETORAN.MENUNGGU]: "Menunggu Konfirmasi",
  [STATUS_SETORAN.DIKONFIRMASI]: "Dikonfirmasi",
  [STATUS_SETORAN.DIAMBIL]: "Sudah Diambil",
};

export const STATUS_BATCH = {
  MULAI: "mulai",
  AKTIF: "aktif",
  SIAP_PANEN: "siap_panen",
  DIPANEN: "dipanen",
  GAGAL: "gagal",
} as const;
export type StatusBatch = (typeof STATUS_BATCH)[keyof typeof STATUS_BATCH];
export const STATUS_BATCH_VALUES: StatusBatch[] = Object.values(STATUS_BATCH);

export const STATUS_BATCH_LABEL: Record<StatusBatch, string> = {
  [STATUS_BATCH.MULAI]: "Baru Dimulai",
  [STATUS_BATCH.AKTIF]: "Aktif Tumbuh",
  [STATUS_BATCH.SIAP_PANEN]: "Siap Panen",
  [STATUS_BATCH.DIPANEN]: "Sudah Dipanen",
  [STATUS_BATCH.GAGAL]: "Gagal",
};

export const KONDISI_HASIL = {
  BAIK: "baik",
  CUKUP: "cukup",
  KURANG: "kurang",
} as const;
export type KondisiHasil = (typeof KONDISI_HASIL)[keyof typeof KONDISI_HASIL];
export const KONDISI_HASIL_VALUES: KondisiHasil[] = Object.values(KONDISI_HASIL);

export const KONDISI_HASIL_LABEL: Record<KondisiHasil, string> = {
  [KONDISI_HASIL.BAIK]: "Baik",
  [KONDISI_HASIL.CUKUP]: "Cukup",
  [KONDISI_HASIL.KURANG]: "Kurang",
};
