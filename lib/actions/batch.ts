"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { KONDISI_HASIL_VALUES, STATUS_BATCH, STATUS_SETORAN, type KondisiHasil } from "@/lib/constants";

export type BatchFormState = { error: string | null; success: boolean };

export async function mulaiBatch(
  _prevState: BatchFormState,
  formData: FormData
): Promise<BatchFormState> {
  const peternakMaggotId = formData.get("peternakMaggotId") as string;
  const setoranIds = formData.getAll("setoranIds").map(String).filter(Boolean);

  // Business rule #1: batch tidak bisa dibuat tanpa minimal 1 setoran dipilih.
  if (setoranIds.length === 0) {
    return { error: "Pilih minimal 1 setoran untuk memulai batch.", success: false };
  }

  const peternak = await db.peternakMaggot.findUnique({ where: { id: peternakMaggotId } });
  if (!peternak) {
    return { error: "Peternak Maggot tidak ditemukan.", success: false };
  }

  const setoranTerpilih = await db.setoranLimbah.findMany({
    where: { id: { in: setoranIds }, peternakMaggotId },
  });

  if (setoranTerpilih.length !== setoranIds.length) {
    return { error: "Ada setoran yang tidak valid untuk Peternak Maggot ini.", success: false };
  }
  if (setoranTerpilih.some((s) => s.status === STATUS_SETORAN.DIAMBIL)) {
    return {
      error: "Salah satu setoran yang dipilih sudah dipakai di batch lain.",
      success: false,
    };
  }

  const tanggalMulai = new Date();
  const tanggalTargetPanen = new Date(tanggalMulai);
  tanggalTargetPanen.setDate(tanggalTargetPanen.getDate() + peternak.siklusHariDefault);

  await db.$transaction(async (tx) => {
    const batch = await tx.batchMaggot.create({
      data: {
        peternakMaggotId,
        status: STATUS_BATCH.AKTIF,
        tanggalMulai,
        tanggalTargetPanen,
      },
    });

    await tx.batchLimbahInput.createMany({
      data: setoranTerpilih.map((s) => ({
        batchId: batch.id,
        setoranLimbahId: s.id,
        beratKgDigunakan: s.beratKg,
      })),
    });

    // Business rule #2: setoran yang dipakai di batch statusnya berubah jadi 'diambil'.
    await tx.setoranLimbah.updateMany({
      where: { id: { in: setoranIds } },
      data: { status: STATUS_SETORAN.DIAMBIL, takenAt: tanggalMulai },
    });
  });

  revalidatePath(`/peternak/${peternakMaggotId}`);
  return { error: null, success: true };
}

export async function catatPanen(
  _prevState: BatchFormState,
  formData: FormData
): Promise<BatchFormState> {
  const batchId = formData.get("batchId") as string;
  const beratMaggotKg = parseFloat(formData.get("beratMaggotKg") as string);
  const beratFrassKg = parseFloat(formData.get("beratFrassKg") as string);
  const kondisiHasil = formData.get("kondisiHasil") as string;

  const batch = await db.batchMaggot.findUnique({ where: { id: batchId } });
  if (!batch) {
    return { error: "Batch tidak ditemukan.", success: false };
  }
  if (batch.status !== STATUS_BATCH.AKTIF && batch.status !== STATUS_BATCH.SIAP_PANEN) {
    return { error: "Batch ini sudah tidak bisa dicatat panennya.", success: false };
  }

  // Business rule #3: panen hanya bisa dicatat kalau berat_maggot_kg diisi > 0.
  if (!(beratMaggotKg > 0)) {
    return { error: "Berat maggot harus diisi lebih dari 0 kg.", success: false };
  }
  if (!KONDISI_HASIL_VALUES.includes(kondisiHasil as KondisiHasil)) {
    return { error: "Kondisi hasil tidak valid.", success: false };
  }

  await db.batchMaggot.update({
    where: { id: batchId },
    data: {
      status: STATUS_BATCH.DIPANEN,
      beratMaggotKg,
      beratFrassKg: beratFrassKg > 0 ? beratFrassKg : 0,
      kondisiHasil,
      tanggalPanen: new Date(),
    },
  });

  revalidatePath(`/peternak/${batch.peternakMaggotId}`);
  return { error: null, success: true };
}
