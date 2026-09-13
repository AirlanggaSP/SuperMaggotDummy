"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { JENIS_LIMBAH_VALUES, type JenisLimbah } from "@/lib/constants";

export type SetoranFormState = { error: string | null; success: boolean };

export async function buatSetoran(
  _prevState: SetoranFormState,
  formData: FormData
): Promise<SetoranFormState> {
  const sppgId = formData.get("sppgId") as string;
  const peternakMaggotId = formData.get("peternakMaggotId") as string;
  const jenisLimbah = formData.get("jenisLimbah") as string;
  const beratKg = parseFloat(formData.get("beratKg") as string);
  const foto = formData.get("foto") as File | null;

  if (!JENIS_LIMBAH_VALUES.includes(jenisLimbah as JenisLimbah)) {
    return { error: "Jenis limbah tidak valid.", success: false };
  }
  if (!(beratKg > 0)) {
    return { error: "Berat harus lebih dari 0 kg.", success: false };
  }

  const pairing = await db.pairing.findFirst({
    where: { sppgId, peternakMaggotId, active: true },
  });
  if (!pairing) {
    return {
      error: "Peternak Maggot ini belum di-pairing aktif dengan SPPG Anda.",
      success: false,
    };
  }

  let fotoUrl: string | null = null;
  if (foto && foto.size > 0) {
    const bytes = Buffer.from(await foto.arrayBuffer());
    const ext = path.extname(foto.name) || ".jpg";
    const filename = `${randomUUID()}${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), bytes);
    fotoUrl = `/uploads/${filename}`;
  }

  await db.setoranLimbah.create({
    data: { sppgId, peternakMaggotId, jenisLimbah, beratKg, fotoUrl },
  });

  revalidatePath(`/sppg/${sppgId}`);
  return { error: null, success: true };
}
