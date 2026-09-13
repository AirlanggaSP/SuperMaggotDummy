"use client";

import { useState } from "react";
import Link from "next/link";
import type { Sppg, PeternakMaggot } from "@prisma/client";

type Role = "sppg" | "peternak";

export function RolePicker({
  sppgs,
  peternaks,
}: {
  sppgs: Sppg[];
  peternaks: PeternakMaggot[];
}) {
  const [role, setRole] = useState<Role | null>(null);

  const entities = role === "sppg" ? sppgs : role === "peternak" ? peternaks : [];
  const basePath = role === "sppg" ? "/sppg" : "/peternak";
  const roleLabel = role === "sppg" ? "SPPG" : "Peternak Maggot BSF";

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="w-full max-w-3xl text-center">
        <div className="mx-auto mb-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-forest">
          <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
            <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M3 7l9 5 9-5M12 12v10" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight">ZeroWaste MBG</h1>
        <p className="mx-auto mt-2.5 mb-10 max-w-md text-[15px] leading-relaxed text-muted">
          Pilih peran untuk masuk. Ini demo — tidak perlu kata sandi, cukup pilih siapa Anda.
        </p>

        {!role && (
          <div className="grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setRole("sppg")}
              className="cursor-pointer rounded-2xl border border-line bg-paper p-5 text-left transition hover:border-moss hover:shadow-[0_4px_16px_rgba(44,95,45,0.08)]"
            >
              <div className="mb-3.5 flex h-9.5 w-9.5 items-center justify-center rounded-[10px] bg-moss-tint">
                <svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px] text-forest">
                  <path
                    d="M3 12l2-7h14l2 7M3 12v7a1 1 0 001 1h1a1 1 0 001-1v-1h10v1a1 1 0 001 1h1a1 1 0 001-1v-7M3 12h18"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="font-display mb-1 text-[15.5px] font-semibold">SPPG</h3>
              <p className="text-[12.5px] leading-relaxed text-muted">
                Dapur MBG — mencatat setoran limbah organik harian.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole("peternak")}
              className="cursor-pointer rounded-2xl border border-line bg-paper p-5 text-left transition hover:border-moss hover:shadow-[0_4px_16px_rgba(44,95,45,0.08)]"
            >
              <div className="mb-3.5 flex h-9.5 w-9.5 items-center justify-center rounded-[10px] bg-amber-tint">
                <svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px] text-amber">
                  <path d="M4 14a4 4 0 018 0 4 4 0 018 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="8" cy="14" r="1" fill="currentColor" />
                  <circle cx="16" cy="14" r="1" fill="currentColor" />
                  <path d="M4 14v3a1 1 0 001 1h14a1 1 0 001-1v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </div>
              <h3 className="font-display mb-1 text-[15.5px] font-semibold">Peternak Maggot BSF</h3>
              <p className="text-[12.5px] leading-relaxed text-muted">
                Mengolah limbah jadi maggot &amp; pupuk, mencatat panen dan distribusi.
              </p>
            </button>

            <Link
              href="/admin"
              className="rounded-2xl border border-line bg-paper p-5 text-left transition hover:border-moss hover:shadow-[0_4px_16px_rgba(44,95,45,0.08)]"
            >
              <div className="mb-3.5 flex h-9.5 w-9.5 items-center justify-center rounded-[10px] bg-[#EFEAF5]">
                <svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px] text-[#6B4FA0]">
                  <rect x="3" y="4" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M7 21h10M12 18v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <path d="M7 9l3 3-3 3M13 15h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="font-display mb-1 text-[15.5px] font-semibold">Admin Kebun Merdesa</h3>
              <p className="text-[12.5px] leading-relaxed text-muted">
                Mengawasi seluruh entitas, kelola pairing, dan ekspor laporan.
              </p>
            </Link>
          </div>
        )}

        {role && (
          <>
            <div className="mt-4.5 overflow-hidden rounded-2xl border border-line text-left">
              <div className="border-b border-line bg-paper-warm px-4.5 py-3.5 text-[13px] text-muted">
                Pilih entitas {roleLabel}
              </div>
              {entities.length === 0 ? (
                <div className="px-4.5 py-7 text-center text-[13px] text-muted">
                  Belum ada entitas {roleLabel} yang terdaftar.
                </div>
              ) : (
                entities.map((entity) => (
                  <Link
                    key={entity.id}
                    href={`${basePath}/${entity.id}`}
                    className="flex items-center justify-between border-b border-line px-4.5 py-3.5 last:border-b-0 hover:bg-paper-warm"
                  >
                    <div>
                      <div className="text-sm font-semibold">{entity.name}</div>
                      <div className="mt-0.5 text-xs text-muted">
                        {entity.location}
                        {"contactPerson" in entity && entity.contactPerson ? ` · ${entity.contactPerson}` : ""}
                      </div>
                    </div>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M9 5l7 7-7 7" stroke="#9AA294" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setRole(null)}
              className="mt-4.5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
            >
              &larr; Pilih peran lain
            </button>
          </>
        )}
      </div>
    </div>
  );
}
