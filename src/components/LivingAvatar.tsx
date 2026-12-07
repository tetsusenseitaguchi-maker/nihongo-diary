"use client";

import { useCallback, useEffect, useRef } from "react";
import { AvatarFigure } from "@/components/AvatarFigure";
import type { AvatarConfig } from "@/lib/avatar";
import { playPop } from "@/lib/sfx";
import { haptic } from "@/lib/haptics";
import { useActPlayer, useOnScreen } from "@/lib/act-player";

/**
 * The learner's avatar, alive — the same small, always-on life Obie has
 * (LivingObie), so the two feel like they belong to one world:
 *
 *   · looks at you: follows a mouse; on touch, glances around now and then
 *     and looks where you touch (CSS variables --gx / --gy, no re-render)
 *   · blinks unevenly and breathes (CSS, "A living avatar" in globals.css)
 *   · tapped: waves, smiles, tilts the head, hops, now and then is surprised
 *   · idle: every so often does something small on its own — looks to the
 *     side, smiles, stretches, waves
 *
 * Each act is a one-shot CSS animation; the next one remounts the drawing so
 * it starts from the top. With reduced motion it holds still.
 * Meant for big spots (profile, editor, home, complete screen) — small round
 * avatars in lists stay still (Avatar in ObiePhoto.tsx).
 */

export type AvatarAct = "rest" | "wave" | "smile" | "tilt" | "hop" | "surprise" | "glance" | "stretch" | "pet" | "lookobie";

/** Each act's length (its longest animation), so the next one waits for it. */
const ACT_MS: Partial<Record<AvatarAct, number>> = { wave: 2400, smile: 1800, tilt: 2000, hop: 1250, surprise: 1400, glance: 2900, stretch: 2800, pet: 2600, lookobie: 2600 };

const TAP_ACTS: AvatarAct[] = ["wave", "smile", "tilt", "hop", "wave", "smile", "surprise"];
const IDLE_ACTS: AvatarAct[] = ["glance", "smile", "tilt", "glance", "stretch", "wave"];

export function LivingAvatar({
  avatar,
  className = "",
  crop = "full",
  interactive = true,
  idle = false,
  act: initialAct = "rest",
  cue,
  label,
  mood,
}: {
  avatar: AvatarConfig;
  className?: string;
  crop?: "full" | "face";
  interactive?: boolean;
  idle?: boolean;
  act?: AvatarAct;
  /** Play an act from outside: a new `n` plays `act` once. */
  cue?: { act: AvatarAct; n: number };
  label?: string;
  /** How the day is going: "happy" (wrote today) keeps a smile on;
   *  "sleepy" (late, nothing written yet) droops the eyes and slows the breath. */
  mood?: "happy" | "sleepy";
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const taps = useRef(0);
  const { act, play, isBusy } = useActPlayer<AvatarAct>(wrap, initialAct, ACT_MS, (a) => `av-act-${a}`);
  const onScreen = useOnScreen(wrap);

  const setGaze = useCallback((gx: number, gy: number) => {
    const el = wrap.current;
    if (!el) return;
    el.style.setProperty("--gx", gx.toFixed(3));
    el.style.setProperty("--gy", gy.toFixed(3));
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = wrap.current;
    if (!el) return;
    const hover = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    let raf = 0;
    let lx = 0;
    let ly = 0;
    const lookAt = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const reach = 420;
      setGaze(
        Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / reach)),
        Math.max(-1, Math.min(1, (y - (r.top + r.height * 0.3)) / reach)),
      );
    };
    if (hover) {
      const onMove = (e: PointerEvent) => {
        lx = e.clientX;
        ly = e.clientY;
        if (!raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            lookAt(lx, ly);
          });
      };
      const onLeave = () => setGaze(0, 0);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
        cancelAnimationFrame(raf);
      };
    }
    let t1 = 0;
    let t2 = 0;
    const glance = () => {
      setGaze(Math.random() * 1.6 - 0.8, Math.random() * 0.8 - 0.4);
      t2 = window.setTimeout(() => setGaze(0, 0), 900 + Math.random() * 1000);
      t1 = window.setTimeout(glance, 3000 + Math.random() * 4500);
    };
    t1 = window.setTimeout(glance, 1500 + Math.random() * 2000);
    const onTouch = (e: PointerEvent) => {
      lookAt(e.clientX, e.clientY);
      window.clearTimeout(t2);
      t2 = window.setTimeout(() => setGaze(0, 0), 1400);
    };
    window.addEventListener("pointerdown", onTouch, { passive: true });
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("pointerdown", onTouch);
    };
  }, [setGaze]);

  useEffect(() => {
    if (!idle) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let last: AvatarAct | null = null;
    const next = () => {
      if (document.visibilityState === "visible") {
        let a: AvatarAct;
        do a = IDLE_ACTS[Math.floor(Math.random() * IDLE_ACTS.length)];
        while (a === last);
        last = a;
        // Something small on its own — but never on top of a tap's act.
        if (!isBusy() && onScreen.current) play(a);
      }
      timer = window.setTimeout(next, 6000 + Math.random() * 7000);
    };
    timer = window.setTimeout(next, 3500 + Math.random() * 3000);
    return () => window.clearTimeout(timer);
  }, [idle, play, isBusy, onScreen]);

  useEffect(() => {
    if (cue && cue.n > 0) play(cue.act);
  }, [cue?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  const onTap = () => {
    const a = TAP_ACTS[taps.current % TAP_ACTS.length];
    taps.current += 1;
    playPop();
    haptic("tap");
    play(a);
  };

  const figure = (
    <span className={`av-live av-act-${act} ${mood ? `av-mood-${mood}` : ""} block h-full w-full`}>
      <AvatarFigure avatar={avatar} crop={crop} className="h-full w-full" />
    </span>
  );

  return (
    <div ref={wrap} className={`relative ${className}`}>
      {interactive ? (
        <button type="button" onClick={onTap} aria-label={label} className="press-in block h-full w-full touch-manipulation rounded-3xl">
          {figure}
        </button>
      ) : (
        figure
      )}
    </div>
  );
}
