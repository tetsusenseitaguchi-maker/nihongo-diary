"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/contexts/locale";
import { RollNumber } from "@/components/RollNumber";
import { haptic } from "@/lib/haptics";
import { playTick } from "@/lib/sfx";
import { FLAME_STAGES, flameStage, nextFlameAt, type FlameStage } from "@/lib/flame";

/**
 * The streak going up, as its own moment after a diary is saved — after the
 * gift has been opened and put away, so the two never play on top of each
 * other (DiaryComplete decides when). A living flame, sparks rising, a ring
 * of glints, and yesterday's number turning over to today's.
 *
 * Tap anywhere to close; it also closes by itself after a few seconds.
 * Display only — the streak itself comes in from lib/streak.ts.
 */
export function StreakMoment({ from, to, onDone }: { from: number; to: number; onDone: () => void }) {
  const t = useT();
  const [go, setGo] = useState(false);
  const [mounted, setMounted] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const sFrom = flameStage(from);
  const sTo = flameStage(to);
  // A new week reached: the flame grows into its next form (lib/flame.ts).
  const evolve = sTo > sFrom;
  const [grown, setGrown] = useState(!evolve);
  const [charging, setCharging] = useState(false);
  const next = nextFlameAt(to);
  const p = FLAME_STAGES[grown ? sTo : sFrom];

  useEffect(() => {
    setMounted(true);
    const timers = [window.setTimeout(() => setGo(true), 450)];
    if (evolve) {
      // the old flame trembles and brightens for a moment first
      timers.push(window.setTimeout(() => setCharging(true), 800));
      timers.push(
        window.setTimeout(() => {
          setGrown(true);
          haptic("success");
        }, 1300),
      );
    }
    timers.push(window.setTimeout(() => doneRef.current(), evolve ? 5600 : 3400));
    return () => timers.forEach((x) => window.clearTimeout(x));
  }, [evolve]);

  if (!mounted) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={evolve ? `${t("complete.streakUp", { n: to })} ${t("flame.evolved")}` : t("complete.streakUp", { n: to })}
      onClick={() => doneRef.current()}
      className="streak-moment fixed inset-0 z-50 grid cursor-pointer place-items-center bg-ink/40 p-6 backdrop-blur-[2px]"
      style={{ ["--sm-glow" as string]: p.glow, ["--em-a" as string]: p.spark[0], ["--em-b" as string]: p.spark[1] }}
    >
      <div className="streak-moment-card relative flex flex-col items-center">
        <div className="relative grid h-44 w-44 place-items-center">
          <span aria-hidden className="streak-moment-halo absolute inset-0 rounded-full" />
          <Glints />
          <Embers key={grown ? "after" : "before"} />
          {evolve ? (
            <>
              {/* the old flame swells and gives way in a flash; the new one
                  bursts out of it, overshoots and settles, a ring rolling out */}
              <BigFlame stage={sFrom} className={`absolute h-36 w-28 ${grown ? "sm-old-out" : charging ? "sm-charge" : ""}`} />
              {grown && (
                <>
                  <span aria-hidden className="sm-flash absolute inset-[-30%] rounded-full" />
                  <span aria-hidden className="sm-ring absolute inset-[8%] rounded-full" />
                  <span aria-hidden className="sm-ring sm-ring-2 absolute inset-[8%] rounded-full" />
                  <BigFlame stage={sTo} className="sm-new-in relative h-40 w-32" />
                </>
              )}
            </>
          ) : (
            <BigFlame stage={sTo} className="relative h-36 w-28" />
          )}
        </div>
        <p className="mt-1 font-serif text-6xl font-bold leading-none tabular-nums text-paper drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
          <RollNumber from={from} to={to} go={go} delay={0} onRoll={() => { playTick(); haptic("success"); }} />
        </p>
        <p className="mt-2 text-lg font-bold text-paper drop-shadow">{t("complete.streakUp", { n: to })}</p>
        {evolve ? (
          grown && (
            <p className="sm-evolved mt-3 rounded-full px-4 py-1.5 text-sm font-bold" style={{ background: p.chip[0], color: p.chip[2] }}>
              {t("flame.evolved")} {t(`flame.stage.${sTo}`)}
            </p>
          )
        ) : (
          next !== null && (
            <p className="mt-2 text-sm font-semibold text-paper/85 drop-shadow">
              {t("flame.next", { n: next - to, name: t(`flame.stage.${flameStage(next)}`) })}
            </p>
          )
        )}
      </div>
    </div>,
    document.body,
  );
}

/**
 * A flame in three tongues — deep red-orange outside, orange, then a white-hot
 * core — each flickering on its own beat from the base, with a soft glow
 * behind. Same hand as the small StreakFlame, more of it.
 */
export function BigFlame({ className = "", stage = 0 }: { className?: string; stage?: FlameStage }) {
  const p = FLAME_STAGES[stage];
  const id = (n: string) => `bf-${n}-${stage}`;
  return (
    <svg viewBox="0 0 80 104" className={className} aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={id("outer")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.outer[0]} />
          <stop offset="0.5" stopColor={p.outer[1]} />
          <stop offset="1" stopColor={p.outer[2]} />
        </linearGradient>
        <linearGradient id={id("mid")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.mid[0]} />
          <stop offset="1" stopColor={p.mid[1]} />
        </linearGradient>
        <radialGradient id={id("core")} cx="0.5" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.35" stopColor={p.core[0]} />
          <stop offset="1" stopColor={p.core[1]} />
        </radialGradient>
      </defs>
      {/* side tongues grow with the stage */}
      {stage >= 1 && (
        <g className="bf-tongue bf-side-l">
          <path d="M24 98 C12 94 4 82 6 68 C7 60 11 55 14 52 C15 60 17 64 20 66" fill={`url(#${id("outer")})`} stroke={p.line} strokeWidth={2} strokeLinejoin="round" />
        </g>
      )}
      {stage >= 2 && (
        <g className="bf-tongue bf-side-r">
          <path d="M56 98 C68 94 76 82 74 68 C73 60 69 55 66 52 C65 60 63 64 60 66" fill={`url(#${id("outer")})`} stroke={p.line} strokeWidth={2} strokeLinejoin="round" />
        </g>
      )}
      <g className="bf-tongue bf-outer">
        <path
          d="M40 4 C46 20 62 30 66 52 C70 74 58 98 40 100 C22 98 10 76 14 56 C16 44 24 38 26 26 C32 34 33 40 34 44 C36 30 38 18 40 4 Z"
          fill={`url(#${id("outer")})`}
          stroke={p.line}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </g>
      <g className="bf-tongue bf-mid">
        <path d="M41 30 C46 42 56 52 56 68 C56 84 48 94 40 94 C30 94 23 84 24 70 C25 60 31 54 33 46 C36 52 37 56 37 60 C39 50 40 40 41 30 Z" fill={`url(#${id("mid")})`} />
      </g>
      <g className="bf-tongue bf-core">
        <path d="M40 54 C44 62 48 68 48 77 C48 86 44 91 40 91 C35 91 32 86 32 79 C32 71 37 64 40 54 Z" fill={`url(#${id("core")})`} />
      </g>
      <path d="M27 34 C24 42 22 50 23 58" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" opacity={0.45} />
    </svg>
  );
}

/** A ring of four-point glints that twinkle in turn. */
function Glints() {
  const n = 9;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const r = 74 + (i % 3) * 8;
        const s = 10 + (i % 3) * 4;
        return (
          <svg
            key={i}
            viewBox="0 0 10 10"
            width={s}
            height={s}
            aria-hidden
            className="streak-glint absolute"
            style={{ left: `calc(50% + ${Math.cos(a) * r}px - ${s / 2}px)`, top: `calc(50% + ${Math.sin(a) * r}px - ${s / 2}px)`, animationDelay: `${(i * 0.17) % 1.2}s` }}
          >
            <path d="M5 0 L6.1 3.9 L10 5 L6.1 6.1 L5 10 L3.9 6.1 L0 5 L3.9 3.9 Z" fill="#FFF3C4" />
          </svg>
        );
      })}
    </>
  );
}

/** Sparks lifting off the flame and fading. */
function Embers() {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="streak-ember absolute rounded-full"
          style={{
            left: `${38 + ((i * 37) % 26)}%`,
            bottom: "30%",
            width: 3 + (i % 3),
            height: 3 + (i % 3),
            animationDelay: `${(i * 0.23) % 1.6}s`,
            ["--dx" as string]: `${((i % 2 ? 1 : -1) * (6 + ((i * 5) % 14)))}px`,
          }}
        />
      ))}
    </>
  );
}
