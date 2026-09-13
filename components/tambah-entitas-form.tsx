"use client";

import { useActionState, useEffect, useRef } from "react";
import { tambahEntitas, type AdminFormState } from "@/lib/actions/admin";

const initialState: AdminFormState = { error: null, success: false };

export function TambahEntitasForm() {
  const [state, formAction, pending] = useActionState(tambahEntitas, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="rounded-2xl border border-line bg-paper">
      <div className="grid grid-cols-1 gap-3.5 p-4.5">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="jenis">
            Jenis
          </label>
          <select
            id="jenis"
            name="jenis"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          >
            <option value="sppg">SPPG</option>
            <option value="peternak">Peternak Maggot BSF</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="nama">
            Nama
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            placeholder="Contoh: SPPG Cikarawang #2"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="lokasi">
            Lokasi
          </label>
          <input
            id="lokasi"
            name="lokasi"
            type="text"
            placeholder="Desa / blok"
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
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
          {pending ? "Menyimpan..." : "Tambah"}
        </button>
      </div>
    </form>
  );
}
