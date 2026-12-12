"use client";

import { useEffect, useState } from "react";
import { StreakFlame } from "@/components/StreakFlame";

/**
 * The streak on the home screen, as a small lit token rather than a line of
 * text: a warm glass chip, the flame with a breathing glow behind it, and the
 * number set large in the display face. A soft band of light passes over it
 * every few seconds; on the first visit of the day the flame flares up.
 *
 * It warms with the length of the streak — amber up to a week, gold from 7
 * days, a deep ember from 30 — so a long streak looks like one.
 * Display only: the number comes in from lib/streak.ts.
 */
const SEEN_KEY = "nd_streak_flare_day";

function tierOf(n: number): "amber" | "gold" | "ember" {
  if (n >= 30) return "ember";
  if (n >= 7) return "gold";
  return "amber";
}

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

  return (
    <span className={`streak-chip streak-chip-${tierOf(days)} relative inline-flex items-center gap-1.5 overflow-hidden rounded-full py-1 pl-1.5 pr-3.5`}>
      <span aria-hidden className="streak-chip-sheen pointer-events-none absolute inset-0" />
      <span className="relative grid h-7 w-7 place-items-center">
        <span aria-hidden className="streak-chip-glow absolute inset-0 rounded-full" />
        <StreakFlame className="relative h-[1.35rem] w-[1.35rem]" burst={burst} />
      </span>
      <span className="relative whitespace-nowrap text-sm font-bold">
        {before}
        <span className={`streak-chip-num font-serif text-lg leading-none tabular-nums ${/^[-‐]/.test(after) ? "" : "mr-[0.12em]"} ${before ? "ml-[0.12em]" : ""} ${burst ? "streak-num-pop" : ""}`}>{days}</span>
        {after}
      </span>
    </span>
  );
}
