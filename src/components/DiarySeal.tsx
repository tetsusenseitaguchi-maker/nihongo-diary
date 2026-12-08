"use client";

import { useEffect } from "react";
import { haptic } from "@/lib/haptics";

/**
 * A seal pressed onto the page when a diary is saved without a correction —
 * the "just save" learner's moment, the way the よく書けました stamp is the
 * corrected learner's. Vermilion ink, the date it was written, a small thud.
 *
 * Shown only on the arrival (?saved=1), once; a reload shows the page plain.
 * Decorative: the save is stated in words elsewhere, so it is aria-hidden.
 */
export function DiarySeal({ date }: { date: string }) {
  useEffect(() => {
    const id = window.setTimeout(() => haptic("tap"), 1050);
    return () => window.clearTimeout(id);
  }, []);
  const [, m, d] = date.split("-").map(Number);
  return (
    <span
      aria-hidden
      className="diary-seal pointer-events-none absolute -bottom-4 -right-2 grid h-[3.6rem] w-[3.6rem] place-items-center rounded-full font-jp leading-none"
    >
      <span className="text-center">
        <span className="block text-[15px] font-bold tracking-[0.08em]">日記</span>
        {m && d ? <span className="mt-1 block text-[10px] font-semibold tabular-nums">{m}.{d}</span> : null}
      </span>
    </span>
  );
}
