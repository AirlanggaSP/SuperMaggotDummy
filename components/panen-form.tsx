"use client";

import { useActionState, useEffect, useRef } from "react";
import { catatPanen, type BatchFormState } from "@/lib/actions/batch";
import { KONDISI_HASIL_VALUES, KONDISI_HASIL_LABEL } from "@/lib/constants";

const initialState: BatchFormState = { error: null, success: false };

export function PanenForm({ batchId }: { batchId: string }) {
  const [state, formAction, pending] = useActionState(catatPanen, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <input type="hidden" name="batchId" value={batchId} />

      <div className="flex flex-col gap-1.5">
        <label className="text-[12.5px] font-semibold" htmlFor={`maggot-${batchId}`}>
          Berat Maggot (kg)
        </label>
        <input
          id={`maggot-${batchId}`}
          name="beratMaggotKg"
          type="number"
          min="0.1"
          step="0.1"
          required
          className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[12.5px] font-semibold" htmlFor={`frass-${batchId}`}>
          Berat Frass (kg)
        </label>
        <input
          id={`frass-${batchId}`}
          name="beratFrassKg"
          type="number"
          min="0"
          step="0.1"
          required
          className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[12.5px] font-semibold" htmlFor={`kondisi-${batchId}`}>
          Kondisi Hasil
        </label>
        <select
          id={`kondisi-${batchId}`}
          name="kondisiHasil"
          required
          className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
        >
          {KONDISI_HASIL_VALUES.map((k) => (
            <option key={k} value={k}>
              {KONDISI_HASIL_LABEL[k]}
            </option>
          ))}
        </select>
      </div>

      {state.error && (
        <div className="sm:col-span-3 rounded-lg border border-clay-line bg-clay-tint px-3 py-2 text-[13px] text-clay">
          {state.error}
        </div>
      )}

      <div className="sm:col-span-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-forest px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-forest-deep disabled:opacity-45"
        >
          {pending ? "Menyimpan..." : "Simpan Hasil Panen"}
        </button>
      </div>
    </form>
  );
}
