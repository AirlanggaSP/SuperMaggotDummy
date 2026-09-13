export function AdminKpiCards({
  totalLimbah,
  totalBatch,
  totalPanen,
  sppgAktif,
}: {
  totalLimbah: number;
  totalBatch: number;
  totalPanen: number;
  sppgAktif: number;
}) {
  const items = [
    { num: `${totalLimbah.toFixed(0)} kg`, label: "Total limbah diproses" },
    { num: `${totalBatch}`, label: "Batch tercatat" },
    { num: `${totalPanen.toFixed(0)} kg`, label: "Total hasil panen" },
    { num: `${sppgAktif}`, label: "SPPG aktif" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-line p-4.5">
          <div className="font-display text-[28px] font-semibold leading-none">{item.num}</div>
          <div className="mt-2 text-[12.5px] text-muted">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
