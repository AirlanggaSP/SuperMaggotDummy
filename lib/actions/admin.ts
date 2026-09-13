"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export type AdminFormState = { error: string | null; success: boolean };

export async function tambahEntitas(
  _prevState: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  const jenis = formData.get("jenis") as string;
  const nama = (formData.get("nama") as string)?.trim();
  const lokasi = (formData.get("lokasi") as string)?.trim() || null;

  if (!nama) {
    return { error: "Nama wajib diisi.", success: false };
  }
  if (jenis !== "sppg" && jenis !== "peternak") {
    return { error: "Jenis entitas tidak valid.", success: false };
  }

  if (jenis === "sppg") {
    await db.sppg.create({ data: { name: nama, location: lokasi } });
  } else {
    await db.peternakMaggot.create({ data: { name: nama, location: lokasi } });
  }

  revalidatePath("/admin");
  return { error: null, success: true };
}

export async function buatPairing(
  _prevState: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  const sppgId = formData.get("sppgId") as string;
  const peternakMaggotId = formData.get("peternakMaggotId") as string;

  if (!sppgId || !peternakMaggotId) {
    return { error: "Pilih SPPG dan Peternak Maggot.", success: false };
  }

  const existing = await db.pairing.findFirst({ where: { sppgId, peternakMaggotId } });
  if (existing) {
    return { error: "Pairing ini sudah ada.", success: false };
  }

  await db.pairing.create({ data: { sppgId, peternakMaggotId, active: true } });

  revalidatePath("/admin");
  return { error: null, success: true };
}
