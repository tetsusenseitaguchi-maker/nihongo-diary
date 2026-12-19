"use client";

import { useEffect, useState } from "react";
import { StreakFlame } from "@/components/StreakFlame";
import { FLAME_STAGES, flameStage } from "@/lib/flame";

/**
 * The streak on the home screen, as a small lit token rather than a line of
 * text: a warm glass chip, the flame with a breathing glow behind it, and the
 * number set large in the display face. A soft band of light passes over it
 * every few seconds; on the first visit of the day the flame flares up.
 *
 * It takes the colour of the streak's flame (lib/flame.ts): every full week
 * the flame grows into a new form, and the chip goes with it.
 * Display only: the number comes in from lib/streak.ts.
 */
const SEEN_KEY = "nd_streak_flare_day";

export function StreakChip({ days, label }: { days: number; label: string }) {
  const [burst, setBurst] = useState(false);
  useEffect(() => {
    const today = new Date().toDateString();
    try {
      if (window.localStorage.getItem(SEEN_KEY) !== today) {
        window.localStorage.setItem(SEEN_KEY, today);
        setBurst(true);
      }
    } catch {
      /* private mode: no flare */
    }
  }, []);

  // "{n}-day streak" → the number set apart from the words around it.
  const [before, after = ""] = label.split("{n}");
  const p = FLAME_STAGES[flameStage(days)];

  return (
    <span
      className="streak-chip relative inline-flex items-center gap-1.5 overflow-hidden rounded-full py-1 pl-1.5 pr-3.5"
      style={{ ["--sc-a" as string]: p.chip[0], ["--sc-b" as string]: p.chip[1], ["--sc-ink" as string]: p.chip[2], ["--sc-glow" as string]: p.glow }}
    >
      <span aria-hidden className="streak-chip-sheen pointer-events-none absolute inset-0" />
      <span className="relative grid h-7 w-7 place-items-center">
        <span aria-hidden className="streak-chip-glow absolute inset-0 rounded-full" />
        <StreakFlame className="relative h-[1.35rem] w-[1.35rem]" burst={burst} days={days} />
      </span>
      <span className="relative whitespace-nowrap text-sm font-bold">
        {before}
        <span className={`streak-chip-num font-serif text-lg leading-none tabular-nums ${/^[-‐]/.test(after) ? "" : "mr-[0.12em]"} ${before ? "ml-[0.12em]" : ""} ${burst ? "streak-num-pop" : ""}`}>{days}</span>
        {after}
      </span>
    </span>
  );
}
