import { STATUS_BATCH, STATUS_BATCH_LABEL, type StatusBatch } from "@/lib/constants";
import { PanenForm } from "@/components/panen-form";

type Batch = {
  id: string;
  status: string;
  tanggalMulai: Date;
  tanggalTargetPanen: Date | null;
  beratMaggotKg: number | null;
  beratFrassKg: number | null;
};

const STATUS_STYLE: Record<StatusBatch, string> = {
  [STATUS_BATCH.MULAI]: "bg-[#F1F2EE] text-muted",
  [STATUS_BATCH.AKTIF]: "bg-moss-tint text-forest-deep",
  [STATUS_BATCH.SIAP_PANEN]: "bg-amber-tint text-amber",
  [STATUS_BATCH.DIPANEN]: "bg-[#F1F2EE] text-muted",
  [STATUS_BATCH.GAGAL]: "bg-clay-tint text-clay",
};

function formatTanggal(d: Date) {
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function hitungUmurHari(tanggalMulai: Date) {
  return Math.floor((Date.now() - tanggalMulai.getTime()) / 86_400_000);
}

export function BatchCard({ batch }: { batch: Batch }) {
  const status = batch.status as StatusBatch;
  const umurHari = hitungUmurHari(batch.tanggalMulai);
  const bisaPanen = status === STATUS_BATCH.AKTIF || status === STATUS_BATCH.SIAP_PANEN;
  const kodeBatch = batch.id.slice(0, 8).toUpperCase();

  return (
    <div className="rounded-2xl border border-line p-4.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">
            Batch #{kodeBatch}
            {status === STATUS_BATCH.DIPANEN && batch.beratMaggotKg !== null
              ? ` — ${batch.beratMaggotKg} kg maggot, ${batch.beratFrassKg ?? 0} kg frass`
              : ""}
          </div>
          <div className="mt-0.5 text-[12.5px] text-muted">
            Mulai {umurHari} hari lalu
            {status !== STATUS_BATCH.DIPANEN && batch.tanggalTargetPanen
              ? ` · Target panen ${formatTanggal(batch.tanggalTargetPanen)}`
              : ""}
          </div>
        </div>
        <span
          className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${STATUS_STYLE[status]}`}
        >
          {STATUS_BATCH_LABEL[status]}
        </span>
      </div>

      {bisaPanen && (
        <details className="mt-3.5 border-t border-line pt-3.5">
          <summary className="cursor-pointer text-[13px] font-semibold text-forest-deep">
            Catat Panen
          </summary>
          <div className="mt-3">
            <PanenForm batchId={batch.id} />
          </div>
        </details>
      )}
    </div>
  );
}
