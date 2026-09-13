import { db } from "../lib/db";
import { JENIS_LIMBAH, STATUS_SETORAN, STATUS_BATCH } from "../lib/constants";

async function main() {
  const sppg = await db.sppg.create({
    data: {
      name: "SPPG Cikarawang #1",
      location: "Cikarawang",
      contactPerson: "Ibu Siti",
    },
  });

  const peternak = await db.peternakMaggot.create({
    data: {
      name: "Peternak Maggot Ade",
      location: "Blok Berkat Cikarawang",
    },
  });

  await db.pairing.create({
    data: {
      sppgId: sppg.id,
      peternakMaggotId: peternak.id,
      active: true,
    },
  });

  await db.setoranLimbah.createMany({
    data: [
      {
        sppgId: sppg.id,
        peternakMaggotId: peternak.id,
        jenisLimbah: JENIS_LIMBAH.ORGANIK_SAYURAN,
        beratKg: 25,
        status: STATUS_SETORAN.MENUNGGU,
      },
      {
        sppgId: sppg.id,
        peternakMaggotId: peternak.id,
        jenisLimbah: JENIS_LIMBAH.ORGANIK_NASI,
        beratKg: 15,
        status: STATUS_SETORAN.DIKONFIRMASI,
        confirmedAt: new Date(),
      },
      {
        sppgId: sppg.id,
        peternakMaggotId: peternak.id,
        jenisLimbah: JENIS_LIMBAH.ORGANIK_CAMPURAN,
        beratKg: 30,
        status: STATUS_SETORAN.DIAMBIL,
        confirmedAt: new Date(),
        takenAt: new Date(),
      },
    ],
  });

  const tanggalMulai = new Date();
  const tanggalTargetPanen = new Date(tanggalMulai);
  tanggalTargetPanen.setDate(tanggalTargetPanen.getDate() + peternak.siklusHariDefault);

  await db.batchMaggot.create({
    data: {
      peternakMaggotId: peternak.id,
      status: STATUS_BATCH.AKTIF,
      tanggalMulai,
      tanggalTargetPanen,
    },
  });

  console.log("Seed selesai: SPPG Cikarawang #1, Peternak Maggot Ade, pairing aktif, 3 setoran, 1 batch aktif.");
}

main()
  .then(async () => {
    await db.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
