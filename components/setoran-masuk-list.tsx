"use client";

import { useActionState, useEffect, useRef } from "react";
import { mulaiBatch, type BatchFormState } from "@/lib/actions/batch";
import { JENIS_LIMBAH_LABEL, STATUS_SETORAN_LABEL, type JenisLimbah, type StatusSetoran } from "@/lib/constants";

const initialState: BatchFormState = { error: null, success: false };

type SetoranMasuk = {
  id: string;
  jenisLimbah: string;
  beratKg: number;
  status: string;
  createdAt: Date;
  sppg: { name: string };
};

export function SetoranMasukList({
  peternakMaggotId,
  setoranMasuk,
}: {
  peternakMaggotId: string;
  setoranMasuk: SetoranMasuk[];
}) {
  const [state, formAction, pending] = useActionState(mulaiBatch, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  if (setoranMasuk.length === 0) {
    return (
      <div className="rounded-2xl border border-line p-7 text-center text-[13px] text-muted">
        Tidak ada setoran menunggu saat ini.
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction}>
      <input type="hidden" name="peternakMaggotId" value={peternakMaggotId} />
      <div className="overflow-hidden rounded-2xl border border-line">
        {setoranMasuk.map((s) => {
          const status = s.status as StatusSetoran;
          return (
            <label
              key={s.id}
              className="flex cursor-pointer items-center gap-3.5 border-b border-line px-4.5 py-3.5 last:border-b-0 hover:bg-paper-warm"
            >
              <input
                type="checkbox"
                name="setoranIds"
                value={s.id}
                className="h-4 w-4 accent-forest"
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">
                  {s.beratKg} kg — {JENIS_LIMBAH_LABEL[s.jenisLimbah as JenisLimbah]}
                </div>
                <div className="mt-0.5 text-[12.5px] text-muted">
                  {s.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} ·
                  dari {s.sppg.name}
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-tint px-2.5 py-1 text-[11.5px] font-semibold text-amber">
                {STATUS_SETORAN_LABEL[status]}
              </span>
            </label>
          );
        })}
      </div>

      {state.error && (
        <div className="mt-3 rounded-lg border border-clay-line bg-clay-tint px-3 py-2 text-[13px] text-clay">
          {state.error}
        </div>
      )}

      <div className="mt-3.5 flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-forest px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-forest-deep disabled:opacity-45"
        >
          {pending ? "Memproses..." : "Terima & Mulai Batch"}
        </button>
      </div>
    </form>
  );
}
