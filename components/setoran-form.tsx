"use client";

import { useActionState, useEffect, useRef } from "react";
import { buatSetoran, type SetoranFormState } from "@/lib/actions/setoran";
import { JENIS_LIMBAH_VALUES, JENIS_LIMBAH_LABEL } from "@/lib/constants";

const initialState: SetoranFormState = { error: null, success: false };

export function SetoranForm({
  sppgId,
  peternakOptions,
}: {
  sppgId: string;
  peternakOptions: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(buatSetoran, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  if (peternakOptions.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-line bg-amber-tint p-4 text-[13px] text-[#7A4A1D]">
        Belum ada Peternak Maggot yang di-pairing aktif dengan SPPG ini — hubungi Admin untuk
        membuat pairing sebelum bisa mencatat setoran.
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="rounded-2xl border border-line bg-paper">
      <input type="hidden" name="sppgId" value={sppgId} />
      <div className="grid grid-cols-1 gap-3.5 p-4.5">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="jenisLimbah">
            Jenis Limbah
          </label>
          <select
            id="jenisLimbah"
            name="jenisLimbah"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          >
            {JENIS_LIMBAH_VALUES.map((jenis) => (
              <option key={jenis} value={jenis}>
                {JENIS_LIMBAH_LABEL[jenis]}
              </option>
            ))}
          </select>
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
            placeholder="Contoh: 15"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="peternakMaggotId">
            Kirim ke Peternak Maggot
          </label>
          <select
            id="peternakMaggotId"
            name="peternakMaggotId"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          >
            {peternakOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="text-[11.5px] text-muted">
            Hanya menampilkan mitra yang sudah terhubung (paired).
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="foto">
            Foto Bukti (opsional)
          </label>
          <input
            id="foto"
            name="foto"
            type="file"
            accept="image/*"
            className="cursor-pointer rounded-lg border border-dashed border-line-strong bg-paper-warm px-2.5 py-3 text-[12.5px] text-muted"
          />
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
          {pending ? "Menyimpan..." : "Simpan Setoran"}
        </button>
      </div>
    </form>
  );
}
