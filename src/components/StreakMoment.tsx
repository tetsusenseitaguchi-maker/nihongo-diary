"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/contexts/locale";
import { RollNumber } from "@/components/RollNumber";
import { haptic } from "@/lib/haptics";
import { playTick } from "@/lib/sfx";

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

  useEffect(() => {
    setMounted(true);
    const a = window.setTimeout(() => setGo(true), 450);
    const b = window.setTimeout(() => doneRef.current(), 3400);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);

  if (!mounted) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("complete.streakUp", { n: to })}
      onClick={() => doneRef.current()}
      className="streak-moment fixed inset-0 z-50 grid cursor-pointer place-items-center bg-ink/40 p-6 backdrop-blur-[2px]"
    >
      <div className="streak-moment-card relative flex flex-col items-center">
        <div className="relative grid h-44 w-44 place-items-center">
          <span aria-hidden className="streak-moment-halo absolute inset-0 rounded-full" />
          <Glints />
          <Embers />
          <BigFlame className="relative h-36 w-28" />
        </div>
        <p className="mt-1 font-serif text-6xl font-bold leading-none tabular-nums text-paper drop-shadow-[0_2px_8px_rgba(217,83,43,0.6)]">
          <RollNumber from={from} to={to} go={go} delay={0} onRoll={() => { playTick(); haptic("success"); }} />
        </p>
        <p className="mt-2 text-lg font-bold text-paper drop-shadow">{t("complete.streakUp", { n: to })}</p>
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
export function BigFlame({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 104" className={className} aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="bf-outer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFB547" />
          <stop offset="0.5" stopColor="#F2722F" />
          <stop offset="1" stopColor="#C83D22" />
        </linearGradient>
        <linearGradient id="bf-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE07A" />
          <stop offset="0.6" stopColor="#FFA43A" />
          <stop offset="1" stopColor="#F2722F" />
        </linearGradient>
        <radialGradient id="bf-core" cx="0.5" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.35" stopColor="#FFF6C8" />
          <stop offset="1" stopColor="#FFD35A" />
        </radialGradient>
      </defs>
      <g className="bf-tongue bf-outer">
        <path
          d="M40 4 C46 20 62 30 66 52 C70 74 58 98 40 100 C22 98 10 76 14 56 C16 44 24 38 26 26 C32 34 33 40 34 44 C36 30 38 18 40 4 Z"
          fill="url(#bf-outer)"
          stroke="#7A2A12"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </g>
      <g className="bf-tongue bf-mid">
        <path d="M41 30 C46 42 56 52 56 68 C56 84 48 94 40 94 C30 94 23 84 24 70 C25 60 31 54 33 46 C36 52 37 56 37 60 C39 50 40 40 41 30 Z" fill="url(#bf-mid)" />
      </g>
      <g className="bf-tongue bf-core">
        <path d="M40 54 C44 62 48 68 48 77 C48 86 44 91 40 91 C35 91 32 86 32 79 C32 71 37 64 40 54 Z" fill="url(#bf-core)" />
      </g>
      <path d="M27 34 C24 42 22 50 23 58" fill="none" stroke="#FFE3A6" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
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
