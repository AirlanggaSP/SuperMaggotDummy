"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-forest px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-forest-deep"
    >
      Cetak / Simpan PDF
    </button>
  );
}
