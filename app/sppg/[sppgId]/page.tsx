import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { SetoranForm } from "@/components/setoran-form";
import { SetoranList } from "@/components/setoran-list";

export default async function SppgDashboardPage({
  params,
}: {
  params: Promise<{ sppgId: string }>;
}) {
  const { sppgId } = await params;

  const sppg = await db.sppg.findUnique({ where: { id: sppgId } });
  if (!sppg) notFound();

  const [setoranList, pairings] = await Promise.all([
    db.setoranLimbah.findMany({
      where: { sppgId },
      orderBy: { createdAt: "desc" },
      include: { peternakMaggot: { select: { name: true } } },
    }),
    db.pairing.findMany({
      where: { sppgId, active: true },
      include: { peternakMaggot: { select: { id: true, name: true } } },
    }),
  ]);

  const totalAll = setoranList.reduce((sum, s) => sum + s.beratKg, 0);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const totalToday = setoranList
    .filter((s) => s.createdAt >= startOfToday)
    .reduce((sum, s) => sum + s.beratKg, 0);

  const peternakOptions = pairings.map((p) => p.peternakMaggot);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:px-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="text-[13px] text-muted">SPPG</div>
        <Link href="/" className="text-[13px] text-muted hover:text-ink">
          Ganti Peran
        </Link>
      </div>

      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Selamat datang, {sppg.name}
      </h1>
      <p className="mt-1.5 max-w-[60ch] text-[14px] leading-relaxed text-muted">
        Catat setoran limbah organik hari ini dan pantau riwayatnya di bawah.
      </p>

      <div className="mt-7 grid grid-cols-2 gap-3.5">
        <div className="rounded-2xl border border-line p-4.5">
          <div className="font-display text-[28px] font-semibold leading-none">{totalAll} kg</div>
          <div className="mt-2 text-[12.5px] text-muted">Total limbah disetor</div>
        </div>
        <div className="rounded-2xl border border-line p-4.5">
          <div className="font-display text-[28px] font-semibold leading-none">{totalToday} kg</div>
          <div className="mt-2 text-[12.5px] text-muted">Limbah hari ini</div>
        </div>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mb-3.5 flex items-baseline justify-between">
            <h2 className="text-[17px] font-semibold">Riwayat Setoran</h2>
            <span className="text-[12.5px] text-muted">{setoranList.length} catatan</span>
          </div>
          <SetoranList setoranList={setoranList} />
        </div>

        <div>
          <div className="mb-3.5 flex items-baseline justify-between">
            <h2 className="text-[17px] font-semibold">Catat Setoran Baru</h2>
          </div>
          <SetoranForm sppgId={sppgId} peternakOptions={peternakOptions} />
        </div>
      </div>
    </div>
  );
}
