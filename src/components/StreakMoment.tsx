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
      className="streak-moment fixed inset-0 z-50 grid cursor-pointer place-items-center bg-black/55 p-6 backdrop-blur-[2px]"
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
 * A flame drawn to look like fire rather than a sticker (2026-12-19): no
 * outline; translucent tongues that fade out at their tips; a white-hot core
 * at the base; a soft glow of light around it; and an SVG turbulence filter
 * that keeps the edges licking and changing shape. Small licks of flame break
 * off the top and vanish. Colours come from the stage (lib/flame.ts); side
 * tongues grow with it. Only shown for a few seconds, so the filter's cost is
 * fine.
 */
export function BigFlame({ className = "", stage = 0 }: { className?: string; stage?: FlameStage }) {
  const p = FLAME_STAGES[stage];
  const id = (n: string) => `bf-${n}-${stage}`;
  const seed = 3 + stage;
  return (
    <svg viewBox="0 0 80 110" className={className} aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={id("outer")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.outer[0]} stopOpacity={0} />
          <stop offset="0.16" stopColor={p.outer[0]} stopOpacity={0.5} />
          <stop offset="0.45" stopColor={p.outer[1]} stopOpacity={0.92} />
          <stop offset="1" stopColor={p.outer[2]} stopOpacity={1} />
        </linearGradient>
        <linearGradient id={id("mid")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.mid[0]} stopOpacity={0} />
          <stop offset="0.28" stopColor={p.mid[0]} stopOpacity={0.85} />
          <stop offset="1" stopColor={p.mid[1]} stopOpacity={1} />
        </linearGradient>
        <radialGradient id={id("core")} cx="0.5" cy="0.72" r="0.6">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor={p.core[0]} stopOpacity={0.95} />
          <stop offset="1" stopColor={p.core[1]} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id("glow")} cx="0.5" cy="0.62" r="0.5">
          <stop offset="0" stopColor={p.outer[1]} stopOpacity={0.7} />
          <stop offset="0.45" stopColor={p.outer[2]} stopOpacity={0.28} />
          <stop offset="1" stopColor={p.outer[2]} stopOpacity={0} />
        </radialGradient>
        {/* the edges lick: moving noise pushes the shapes about */}
        <filter id={id("lick")} x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022 0.06" numOctaves={2} seed={seed} result="n">
            <animate attributeName="baseFrequency" dur="1.7s" values="0.022 0.06;0.03 0.08;0.025 0.05;0.022 0.06" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale={8} xChannelSelector="R" yChannelSelector="G" result="d" />
          {/* fire has no hard edge */}
          <feGaussianBlur in="d" stdDeviation={0.7} />
        </filter>
        <filter id={id("soft")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={1.6} />
        </filter>
      </defs>
      {/* light thrown around the fire */}
      <ellipse cx={40} cy={66} rx={50} ry={52} fill={`url(#${id("glow")})`} className="bf-glow" />
      <g filter={`url(#${id("lick")})`} style={{ mixBlendMode: "screen" }}>
        {stage >= 1 && (
          <path className="bf-tongue bf-side-l" d="M25 99 C13 94 7 81 9 68 C10 61 13 56 16 52 C16 60 18 65 22 68 C21 78 22 90 25 99 Z" fill={`url(#${id("outer")})`} />
        )}
        {stage >= 2 && (
          <path className="bf-tongue bf-side-r" d="M55 99 C67 94 73 81 71 68 C70 61 67 56 64 52 C64 60 62 65 58 68 C59 78 58 90 55 99 Z" fill={`url(#${id("outer")})`} />
        )}
        <path
          className="bf-tongue bf-outer"
          d="M40 2 C44 18 52 26 56 38 C58 30 57 24 55 18 C64 28 70 42 69 60 C68 80 56 98 40 100 C24 98 12 80 11 60 C10 46 16 36 22 28 C22 36 24 42 27 46 C27 32 33 18 40 2 Z"
          fill={`url(#${id("outer")})`}
        />
        <path
          className="bf-tongue bf-mid"
          d="M41 24 C44 37 52 45 54 60 C56 76 49 92 40 93 C31 92 24 78 26 64 C27 56 31 50 34 44 C35 50 36 54 38 56 C37 45 39 35 41 24 Z"
          fill={`url(#${id("mid")})`}
        />
      </g>
      {/* licks breaking off the top */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className="bf-lick"
          d="M0 -8 C1.6 -3 2.4 0 2.4 3 C2.4 5.2 1.3 6 0 6 C-1.3 6 -2.4 5.2 -2.4 3 C-2.4 0 -1.6 -3 0 -8 Z"
          transform={`translate(${35 + i * 5} ${26 + (i % 2) * 6})`}
          fill={p.mid[1]}
          filter={`url(#${id("soft")})`}
          style={{ animationDelay: `${i * 0.45}s` }}
        />
      ))}
      {/* white-hot heart at the base */}
      <g className="bf-tongue bf-core" filter={`url(#${id("soft")})`}>
        <path d="M40 56 C45 64 49 71 49 80 C49 88 45 93 40 93 C35 93 31 88 31 80 C31 71 35 64 40 56 Z" fill={`url(#${id("core")})`} />
        <ellipse cx={40} cy={84} rx={6} ry={7} fill="#FFFFFF" opacity={0.9} />
      </g>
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
