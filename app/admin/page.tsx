import Link from "next/link";
import { db } from "@/lib/db";
import { STATUS_BATCH } from "@/lib/constants";
import { AdminKpiCards } from "@/components/admin-kpi-cards";
import { TambahEntitasForm } from "@/components/tambah-entitas-form";
import { PairingManager } from "@/components/pairing-manager";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [sppgs, peternaks, pairings, limbah, batchCount, panen] = await Promise.all([
    db.sppg.findMany({ orderBy: { name: "asc" } }),
    db.peternakMaggot.findMany({ orderBy: { name: "asc" } }),
    db.pairing.findMany({
      where: { active: true },
      include: { sppg: { select: { name: true } }, peternakMaggot: { select: { name: true } } },
    }),
    db.setoranLimbah.aggregate({ _sum: { beratKg: true } }),
    db.batchMaggot.count(),
    db.batchMaggot.aggregate({
      where: { status: STATUS_BATCH.DIPANEN },
      _sum: { beratMaggotKg: true },
    }),
  ]);

  const pairedSppgIds = new Set(pairings.map((p) => p.sppgId));
  const unpairedSppgNames = sppgs.filter((s) => !pairedSppgIds.has(s.id)).map((s) => s.name);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10 sm:px-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="text-[13px] text-muted">Admin</div>
        <Link href="/" className="text-[13px] text-muted hover:text-ink">
          Ganti Peran
        </Link>
      </div>

      <h1 className="font-display text-2xl font-semibold tracking-tight">Dashboard Admin</h1>
      <p className="mt-1.5 max-w-[60ch] text-[14px] leading-relaxed text-muted">
        Ringkasan seluruh entitas dalam program, kelola akun dan pairing.
      </p>

      <div className="mt-7">
        <AdminKpiCards
          totalLimbah={limbah._sum.beratKg ?? 0}
          totalBatch={batchCount}
          totalPanen={panen._sum.beratMaggotKg ?? 0}
          sppgAktif={sppgs.filter((s) => s.active).length}
        />
      </div>

      {unpairedSppgNames.length > 0 && (
        <div className="mt-7 rounded-2xl border border-amber-line bg-amber-tint p-4 text-[13px] text-[#7A4A1D]">
          <strong>{unpairedSppgNames.length} SPPG belum di-pairing:</strong>{" "}
          {unpairedSppgNames.join(", ")} — belum bisa menyetor limbah sampai dipasangkan dengan
          Peternak Maggot.
        </div>
      )}

      <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col gap-8">
          <div>
            <div className="mb-3.5">
              <h2 className="text-[17px] font-semibold">Entitas Terdaftar</h2>
            </div>
            <div className="overflow-hidden rounded-2xl border border-line">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border-b border-line px-4.5 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-muted">
                      Nama
                    </th>
                    <th className="border-b border-line px-4.5 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-muted">
                      Peran
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sppgs.map((s) => (
                    <tr key={s.id}>
                      <td className="border-b border-line px-4.5 py-3 text-[13.5px]">{s.name}</td>
                      <td className="border-b border-line px-4.5 py-3 text-[13.5px]">SPPG</td>
                    </tr>
                  ))}
                  {peternaks.map((p) => (
                    <tr key={p.id}>
                      <td className="border-b border-line px-4.5 py-3 text-[13.5px] last:border-b-0">
                        {p.name}
                      </td>
                      <td className="border-b border-line px-4.5 py-3 text-[13.5px] last:border-b-0">
                        Peternak Maggot
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="mb-3.5">
              <h2 className="text-[17px] font-semibold">Pairing Aktif</h2>
            </div>
            {pairings.length === 0 ? (
              <div className="rounded-2xl border border-line p-7 text-center text-[13px] text-muted">
                Belum ada pairing.
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-line">
                {pairings.map((p) => (
                  <div
                    key={p.id}
                    className="border-b border-line px-4.5 py-3.5 text-sm font-semibold last:border-b-0"
                  >
                    {p.sppg.name} &harr; {p.peternakMaggot.name}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div>
            <div className="mb-3.5">
              <h2 className="text-[17px] font-semibold">Tambah Entitas</h2>
            </div>
            <TambahEntitasForm />
          </div>

          <div>
            <div className="mb-3.5">
              <h2 className="text-[17px] font-semibold">Buat Pairing</h2>
            </div>
            <PairingManager
              sppgOptions={sppgs.map((s) => ({ id: s.id, name: s.name }))}
              peternakOptions={peternaks.map((p) => ({ id: p.id, name: p.name }))}
            />
          </div>

          <Link
            href="/admin/laporan"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-forest px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-forest-deep"
          >
            Lihat Laporan
          </Link>
        </div>
      </div>
    </div>
  );
}
