"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useT } from "@/contexts/locale";
import { daysToNextMilestone } from "@/lib/streak";
import { StreakFlame } from "@/components/StreakFlame";
import { playPop } from "@/lib/sfx";

function tint(v: string): CSSProperties {
  return { ["--tint" as string]: `var(${v})` } as CSSProperties;
}

/**
 * 🔥 N — the streak, at the moment it was just extended.
 *
 * Placed with the praise band rather than with the statistics, because that is
 * what it is: the learner has written today, and this says so before anything
 * is corrected or explained. The dashboard carries the same number as a
 * standing figure; this one exists for the instant it changes.
 *
 * Day 1 gets the same warmth as day 30, and a streak that broke and restarted
 * IS day 1 — nothing here knows or says that a longer run ended. Production
 * data is the argument: 174 learners wrote exactly one diary and stopped, and
 * 293 are on zero today. The transition worth paying for is 1 → 2, not 29 → 30.
 *
 * Shown on every plan. Loss aversion is not a paid feature.
 *
 * Used by CorrectionTopBlock (after a correction) and SavedArrival (after
 * "just save" / "ask the community"). Key it on the count at the call site.
 */
export function StreakBadge({ days }: { days: number }) {
  const t = useT();
  // The flame flares and the number ticks up from yesterday's count to
  // today's: the badge exists for the instant the streak grows, so it shows
  // that instant. With reduced motion it simply shows today's number.
  const [shown, setShown] = useState(days > 1 ? days - 1 : days);
  useEffect(() => {
    if (shown === days) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(days);
      return;
    }
    const id = window.setTimeout(() => {
      setShown(days);
      playPop();
    }, 650);
    return () => window.clearTimeout(id);
    // Once per new value of days; `shown` is what it moves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);
  if (days <= 0) return null;
  const milestone = daysToNextMilestone(days);
  return (
    <div
      className="gloss-panel flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-[var(--radius-card)] px-5 py-3.5"
      style={tint("--color-tint-sand")}
    >
      <span className="inline-flex items-center gap-1.5 text-[17px] font-bold text-pine">
        <StreakFlame burst className="h-6 w-6 shrink-0 self-center" />
        <span key={shown} className={shown === days && days > 1 ? "streak-num-pop" : ""}>
          {shown === 1 ? t("streak.dayOne") : t("streak.days", { n: shown })}
        </span>
      </span>
      {milestone && (
        <span className="text-xs text-ink/65">
          {t("streak.toNext", { n: milestone.remaining, m: milestone.next })}
        </span>
      )}
    </div>
  );
}

