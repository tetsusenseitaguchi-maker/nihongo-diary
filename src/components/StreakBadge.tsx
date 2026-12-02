"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useT } from "@/contexts/locale";
import { STREAK_MILESTONES, daysToNextMilestone } from "@/lib/streak";
import { StreakFlame } from "@/components/StreakFlame";
import { playPop, playWalkArrival } from "@/lib/sfx";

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
  // 3, 7, 14, 30, 60, 100: the days the streak reaches a rung get the big
  // version — a large flame, confetti, the arrival chime. Every other day
  // keeps the quiet badge; celebrating daily would celebrate nothing.
  const isMilestone = (STREAK_MILESTONES as readonly number[]).includes(days);
  useEffect(() => {
    if (shown === days) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(days);
      return;
    }
    const id = window.setTimeout(() => {
      setShown(days);
      if (isMilestone) playWalkArrival({ reducedMotion: false });
      else playPop();
    }, 650);
    return () => window.clearTimeout(id);
    // Once per new value of days; `shown` is what it moves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);
  if (days <= 0) return null;
  const milestone = daysToNextMilestone(days);
  if (isMilestone) {
    return (
      <div
        className="gloss-panel relative overflow-hidden rounded-[var(--radius-card)] px-5 pb-5 pt-6 text-center"
        style={tint("--color-tint-sand")}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className="place-confetti absolute top-0 block h-2.5 w-1.5 rounded-sm"
              style={{
                left: `${6 + ((i * 41) % 88)}%`,
                background: ["#e8743b", "#f7c444", "#5b8a6f", "#e46a6a"][i % 4],
                animationDelay: `${650 + (i % 6) * 70}ms`,
                ["--drift" as string]: `${((i % 5) - 2) * 12}px`,
              }}
            />
          ))}
        </div>
        <StreakFlame burst className="relative mx-auto h-14 w-14" />
        <p key={shown} className={`relative mt-2 font-serif text-2xl font-bold text-pine ${shown === days ? "streak-num-pop" : ""}`}>
          {shown === days ? t("streak.milestone", { n: days }) : t("streak.days", { n: shown })}
        </p>
        {milestone && (
          <p className="relative mt-1 text-xs text-ink/70">
            {t("streak.toNext", { n: milestone.remaining, m: milestone.next })}
          </p>
        )}
      </div>
    );
  }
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

