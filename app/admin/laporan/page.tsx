import Link from "next/link";
import { db } from "@/lib/db";
import { STATUS_BATCH } from "@/lib/constants";
import { PrintButton } from "@/components/print-button";

export const dynamic = "force-dynamic";

export default async function LaporanPage() {
  const [limbah, panen, distribusi] = await Promise.all([
    db.setoranLimbah.aggregate({ _sum: { beratKg: true } }),
    db.batchMaggot.aggregate({
      where: { status: STATUS_BATCH.DIPANEN },
      _sum: { beratMaggotKg: true, beratFrassKg: true },
    }),
    db.distribusi.aggregate({ _sum: { nilaiTransaksi: true } }),
  ]);

  const totalLimbah = limbah._sum.beratKg ?? 0;
  const totalMaggot = panen._sum.beratMaggotKg ?? 0;
  const totalFrass = panen._sum.beratFrassKg ?? 0;
  const totalNilaiDistribusi = distribusi._sum.nilaiTransaksi ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 print:max-w-none print:px-0 print:py-0 sm:px-10">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <div className="text-[13px] text-muted">Laporan</div>
        <Link href="/admin" className="text-[13px] text-muted hover:text-ink">
          Kembali ke Dashboard
        </Link>
      </div>

      <div className="print:hidden">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Laporan Dampak Program
        </h1>
        <p className="mt-1.5 max-w-[60ch] text-[14px] leading-relaxed text-muted">
          Ringkasan operasional untuk pengawasan program — siap dicetak atau disimpan sebagai PDF.
        </p>
      </div>

      <div className="mt-7 rounded-2xl border border-line p-8 print:mt-0 print:rounded-none print:border-0 print:p-0">
        <div className="mb-6 text-center">
          <h2 className="font-display text-xl font-semibold">
            Laporan Operasional &amp; Dampak Lingkungan
          </h2>
          <div className="mt-1 text-[13px] text-muted">Kawasan Pilot: Desa Cikarawang</div>
        </div>

        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border-b border-line px-4.5 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-muted">
                Indikator
              </th>
              <th className="border-b border-line px-4.5 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-muted">
                Volume
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b border-line px-4.5 py-3 text-[13.5px]">Limbah organik terolah</td>
              <td className="border-b border-line px-4.5 py-3 text-[13.5px]">{totalLimbah.toFixed(1)} kg</td>
            </tr>
            <tr>
              <td className="border-b border-line px-4.5 py-3 text-[13.5px]">Maggot BSF diproduksi</td>
              <td className="border-b border-line px-4.5 py-3 text-[13.5px]">{totalMaggot.toFixed(1)} kg</td>
            </tr>
            <tr>
              <td className="border-b border-line px-4.5 py-3 text-[13.5px]">Pupuk frass dihasilkan</td>
              <td className="border-b border-line px-4.5 py-3 text-[13.5px]">{totalFrass.toFixed(1)} kg</td>
            </tr>
            <tr>
              <td className="px-4.5 py-3 text-[13.5px]">Nilai distribusi tercatat</td>
              <td className="px-4.5 py-3 text-[13.5px]">
                Rp {totalNilaiDistribusi.toLocaleString("id-ID")}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-6 flex justify-end print:hidden">
          <PrintButton />
        </div>
      </div>
    </div>
  );
}
