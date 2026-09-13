"use client";

import { useActionState, useEffect, useRef } from "react";
import { buatPairing, type AdminFormState } from "@/lib/actions/admin";

const initialState: AdminFormState = { error: null, success: false };

type EntityOption = { id: string; name: string };

export function PairingManager({
  sppgOptions,
  peternakOptions,
}: {
  sppgOptions: EntityOption[];
  peternakOptions: EntityOption[];
}) {
  const [state, formAction, pending] = useActionState(buatPairing, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="rounded-2xl border border-line bg-paper">
      <div className="grid grid-cols-1 gap-3.5 p-4.5">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="sppgId">
            SPPG
          </label>
          <select
            id="sppgId"
            name="sppgId"
            required
            className="w-full rounded-lg border border-line-strong px-2.5 py-2 text-[13.5px] focus:border-forest focus:outline-none focus:ring-3 focus:ring-moss-tint"
          >
            {sppgOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12.5px] font-semibold" htmlFor="peternakMaggotId">
            Peternak Maggot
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
          {pending ? "Memproses..." : "Pasangkan"}
        </button>
      </div>
    </form>
  );
}
