import {
  JENIS_LIMBAH_LABEL,
  STATUS_SETORAN,
  STATUS_SETORAN_LABEL,
  type JenisLimbah,
  type StatusSetoran,
} from "@/lib/constants";

type SetoranRow = {
  id: string;
  jenisLimbah: string;
  beratKg: number;
  status: string;
  createdAt: Date;
  peternakMaggot: { name: string };
};

const STATUS_STYLE: Record<StatusSetoran, string> = {
  [STATUS_SETORAN.MENUNGGU]: "bg-amber-tint text-amber",
  [STATUS_SETORAN.DIKONFIRMASI]: "bg-moss-tint text-forest-deep",
  [STATUS_SETORAN.DIAMBIL]: "bg-[#F1F2EE] text-muted",
};

const STATUS_BORDER: Record<StatusSetoran, string> = {
  [STATUS_SETORAN.MENUNGGU]: "border-l-amber",
  [STATUS_SETORAN.DIKONFIRMASI]: "border-l-forest",
  [STATUS_SETORAN.DIAMBIL]: "border-l-faint",
};

export function SetoranList({ setoranList }: { setoranList: SetoranRow[] }) {
  if (setoranList.length === 0) {
    return (
      <div className="rounded-2xl border border-line p-7 text-center text-[13px] text-muted">
        Belum ada setoran tercatat.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      {setoranList.map((s) => {
        const status = s.status as StatusSetoran;
        return (
          <div
            key={s.id}
            className={`flex items-center gap-3.5 border-b border-b-line border-l-[3px] px-4.5 py-3.5 last:border-b-0 ${STATUS_BORDER[status]}`}
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">
                {s.beratKg} kg — {JENIS_LIMBAH_LABEL[s.jenisLimbah as JenisLimbah]}
              </div>
              <div className="mt-0.5 text-[12.5px] text-muted">
                {s.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} · ke{" "}
                {s.peternakMaggot.name}
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${STATUS_STYLE[status]}`}
            >
              {STATUS_SETORAN_LABEL[status]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
