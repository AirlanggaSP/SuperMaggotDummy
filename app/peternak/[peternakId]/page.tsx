import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { STATUS_SETORAN, STATUS_BATCH, type StatusBatch } from "@/lib/constants";
import { SetoranMasukList } from "@/components/setoran-masuk-list";
import { BatchCard } from "@/components/batch-card";
import { DistribusiForm } from "@/components/distribusi-form";

export default async function PeternakDashboardPage({
  params,
}: {
  params: Promise<{ peternakId: string }>;
}) {
  const { peternakId } = await params;

  const peternak = await db.peternakMaggot.findUnique({ where: { id: peternakId } });
  if (!peternak) notFound();

  const [setoranMasuk, batches, distribusiList] = await Promise.all([
    db.setoranLimbah.findMany({
      where: {
        peternakMaggotId: peternakId,
        status: { in: [STATUS_SETORAN.MENUNGGU, STATUS_SETORAN.DIKONFIRMASI] },
      },
      orderBy: { createdAt: "asc" },
      include: { sppg: { select: { name: true } } },
    }),
    db.batchMaggot.findMany({
      where: { peternakMaggotId: peternakId },
      orderBy: { tanggalMulai: "desc" },
      include: { distribusi: { select: { beratKg: true } } },
    }),
    db.distribusi.findMany({
      where: { peternakMaggotId: peternakId },
      orderBy: { tanggalDistribusi: "desc" },
    }),
  ]);

  const batchDipanen = batches.filter((b) => b.status === STATUS_BATCH.DIPANEN);
  const stokMaggot = batchDipanen.reduce((sum, b) => {
    const sudahDistribusi = b.distribusi.reduce((s, d) => s + d.beratKg, 0);
    return sum + Math.max((b.beratMaggotKg ?? 0) - sudahDistribusi, 0);
  }, 0);
  const stokFrass = batchDipanen.reduce((sum, b) => sum + (b.beratFrassKg ?? 0), 0);

  const batchOptions = batchDipanen.map((b) => {
    const sudahDistribusi = b.distribusi.reduce((s, d) => s + d.beratKg, 0);
    return { id: b.id, sisa: (b.beratMaggotKg ?? 0) - sudahDistribusi };
  });

  const statusBatchBerjalan: StatusBatch[] = [
    STATUS_BATCH.MULAI,
    STATUS_BATCH.AKTIF,
    STATUS_BATCH.SIAP_PANEN,
  ];
  const batchBerjalan = batches.filter((b) =>
    statusBatchBerjalan.includes(b.status as StatusBatch)
  ).length;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10 sm:px-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="text-[13px] text-muted">Peternak Maggot BSF</div>
        <Link href="/" className="text-[13px] text-muted hover:text-ink">
          Ganti Peran
        </Link>
      </div>

      <h1 className="font-display text-2xl font-semibold tracking-tight">{peternak.name}</h1>
      <p className="mt-1.5 max-w-[60ch] text-[14px] leading-relaxed text-muted">
        Kelola setoran masuk, batch budidaya, hasil panen, dan distribusi.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-2xl border border-line p-4.5">
          <div className="font-display text-[28px] font-semibold leading-none">
            {stokMaggot.toFixed(1)} kg
          </div>
          <div className="mt-2 text-[12.5px] text-muted">Stok maggot siap distribusi</div>
        </div>
        <div className="rounded-2xl border border-line p-4.5">
          <div className="font-display text-[28px] font-semibold leading-none">
            {stokFrass.toFixed(1)} kg
          </div>
          <div className="mt-2 text-[12.5px] text-muted">Stok pupuk frass</div>
        </div>
        <div className="rounded-2xl border border-line p-4.5">
          <div className="font-display text-[28px] font-semibold leading-none">{batchBerjalan}</div>
          <div className="mt-2 text-[12.5px] text-muted">Batch sedang berjalan</div>
        </div>
      </div>

      <div className="mt-9">
        <div className="mb-3.5 flex items-baseline justify-between">
          <h2 className="text-[17px] font-semibold">Setoran Masuk</h2>
          <span className="text-[12.5px] text-muted">{setoranMasuk.length} menunggu diproses</span>
        </div>
        <SetoranMasukList peternakMaggotId={peternakId} setoranMasuk={setoranMasuk} />
      </div>

      <div className="mt-9">
        <div className="mb-3.5 flex items-baseline justify-between">
          <h2 className="text-[17px] font-semibold">Batch Budidaya</h2>
          <span className="text-[12.5px] text-muted">{batches.length} batch</span>
        </div>
        {batches.length === 0 ? (
          <div className="rounded-2xl border border-line p-7 text-center text-[13px] text-muted">
            Belum ada batch. Terima setoran untuk memulai.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {batches.map((b) => (
              <BatchCard key={b.id} batch={b} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mb-3.5 flex items-baseline justify-between">
            <h2 className="text-[17px] font-semibold">Riwayat Distribusi</h2>
          </div>
          {distribusiList.length === 0 ? (
            <div className="rounded-2xl border border-line p-7 text-center text-[13px] text-muted">
              Belum ada distribusi tercatat.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line">
              {distribusiList.map((d) => (
                <div key={d.id} className="border-b border-line px-4.5 py-3.5 last:border-b-0">
                  <div className="text-sm font-semibold">
                    {d.beratKg} kg &rarr; {d.penerimaNama}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-muted">
                    {d.penerimaKontak || "—"} · Rp{" "}
                    {Number(d.nilaiTransaksi ?? 0).toLocaleString("id-ID")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-3.5 flex items-baseline justify-between">
            <h2 className="text-[17px] font-semibold">Catat Distribusi</h2>
          </div>
          <DistribusiForm peternakMaggotId={peternakId} batchOptions={batchOptions} />
        </div>
      </div>
    </div>
  );
}
