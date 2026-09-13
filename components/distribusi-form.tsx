"use client";

import { useActionState, useEffect, useRef } from "react";
import { catatDistribusi, type DistribusiFormState } from "@/lib/actions/distribusi";

const initialState: DistribusiFormState = { error: null, success: false };

type BatchOption = { id: string; sisa: number };

export function DistribusiForm({
  peternakMaggotId,
  batchOptions,
}: {
  peternakMaggotId: string;
  batchOptions: BatchOption[];
}) {
  const [state, formAction, pending] = useActionState(catatDistribusi, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  if (batchOptions.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-line bg-amber-tint p-4 text-[13px] text-[#7A4A1D]">
        Belum ada batch yang sudah dipanen — distribusi baru bisa dicatat setelah ada hasil panen.
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="rounded-2xl border border-line bg-paper">
      <input type="hidden" name="peternakMaggotId" value={peternakMaggotId} />
      <div className="grid grid-cols-1 gap-3.5 p-4.5">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="batchId">
            Batch Sumber
          </label>
          <select
            id="batchId"
            name="batchId"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          >
            {batchOptions.map((b) => (
              <option key={b.id} value={b.id}>
                Batch #{b.id.slice(0, 8).toUpperCase()} (sisa {b.sisa.toFixed(1)} kg)
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="penerimaNama">
            Nama Penerima
          </label>
          <input
            id="penerimaNama"
            name="penerimaNama"
            type="text"
            placeholder="Contoh: Peternak Ayam Sugi"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="penerimaKontak">
            Kontak
          </label>
          <input
            id="penerimaKontak"
            name="penerimaKontak"
            type="text"
            placeholder="08xx"
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="penerimaLokasi">
            Lokasi
          </label>
          <input
            id="penerimaLokasi"
            name="penerimaLokasi"
            type="text"
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="beratKg">
            Berat (kg)
          </label>
          <input
            id="beratKg"
            name="beratKg"
            type="number"
            min="0.1"
            step="0.1"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="nilaiTransaksi">
            Nilai Transaksi (Rp)
          </label>
          <input
            id="nilaiTransaksi"
            name="nilaiTransaksi"
            type="number"
            min="0"
            step="1000"
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          />
          <div className="text-[11.5px] text-muted">
            Pencatatan nilai saja — bukan transaksi uang nyata di dalam sistem.
          </div>
        </div>

        {state.error && (
          <div className="rounded-lg border border-clay-line bg-clay-tint px-3 py-2 text-[13px] text-clay">
            {state.error}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2.5 border-t border-line px-4.5 py-3.5">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-forest px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-forest-deep disabled:opacity-45"
        >
          {pending ? "Menyimpan..." : "Simpan Distribusi"}
        </button>
      </div>
    </form>
  );
}
