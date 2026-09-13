"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { STATUS_BATCH } from "@/lib/constants";

export type DistribusiFormState = { error: string | null; success: boolean };

export async function catatDistribusi(
  _prevState: DistribusiFormState,
  formData: FormData
): Promise<DistribusiFormState> {
  const peternakMaggotId = formData.get("peternakMaggotId") as string;
  const batchId = formData.get("batchId") as string;
  const penerimaNama = (formData.get("penerimaNama") as string)?.trim();
  const penerimaKontak = (formData.get("penerimaKontak") as string)?.trim() || null;
  const penerimaLokasi = (formData.get("penerimaLokasi") as string)?.trim() || null;
  const beratKg = parseFloat(formData.get("beratKg") as string);
  const nilaiTransaksiRaw = formData.get("nilaiTransaksi") as string;
  const nilaiTransaksi = nilaiTransaksiRaw ? parseFloat(nilaiTransaksiRaw) : null;

  if (!penerimaNama) {
    return { error: "Nama penerima wajib diisi.", success: false };
  }
  if (!(beratKg > 0)) {
    return { error: "Berat distribusi harus lebih dari 0 kg.", success: false };
  }

  const batch = await db.batchMaggot.findFirst({
    where: { id: batchId, peternakMaggotId },
    include: { distribusi: { select: { beratKg: true } } },
  });
  if (!batch) {
    return { error: "Batch sumber tidak ditemukan untuk Peternak Maggot ini.", success: false };
  }
  if (batch.status !== STATUS_BATCH.DIPANEN || batch.beratMaggotKg === null) {
    return { error: "Batch ini belum dipanen, belum ada hasil untuk didistribusikan.", success: false };
  }

  const sudahDidistribusikan = batch.distribusi.reduce((sum, d) => sum + d.beratKg, 0);
  const sisa = batch.beratMaggotKg - sudahDidistribusikan;

  // Business rule #4: berat distribusi tidak boleh melebihi sisa hasil panen batch.
  if (beratKg > sisa + 0.0001) {
    return {
      error: `Melebihi sisa hasil panen batch (sisa ${sisa.toFixed(1)} kg).`,
      success: false,
    };
  }

  // Business rule #5: nilai_transaksi murni pencatatan — tidak ada logika payment di sini.
  await db.distribusi.create({
    data: {
      peternakMaggotId,
      batchId,
      penerimaNama,
      penerimaKontak,
      penerimaLokasi,
      beratKg,
      nilaiTransaksi,
      tanggalDistribusi: new Date(),
    },
  });

  revalidatePath(`/peternak/${peternakMaggotId}`);
  return { error: null, success: true };
}
