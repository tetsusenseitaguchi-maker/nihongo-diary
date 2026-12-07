"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ObieFront } from "@/components/ObieFront";
import { playPop } from "@/lib/sfx";
import { haptic } from "@/lib/haptics";
import { useActPlayer, useOnScreen } from "@/lib/act-player";

/**
 * Obie, alive (2026-12-05) — the front-facing drawing (ObieFront) with the
 * small, always-on behaviour that makes a character feel like someone:
 *
 *   · he looks at you. With a mouse, his eyes and head follow the pointer;
 *     on a touch screen he glances around on his own every few seconds and
 *     looks at where you touch. Written to CSS variables (--gx / --gy) on the
 *     wrapper, so following the pointer never re-renders React.
 *   · he blinks unevenly and breathes (CSS, in ObieFront's own rules).
 *   · tapped, he reacts — a pet with hearts most of the time, a wag, a head
 *     tilt, a happy double hop, and now and then a surprised jump — with the
 *     pop of the learner's sound set.
 *   · cheerOnView: one happy hop the first time he scrolls into view (the
 *     diary complete card).
 *
 * Motion lives in globals.css ("A living Obie"). Each act is a one-shot CSS
 * animation; playing the next one remounts the drawing (key) so it starts
 * from the top. With prefers-reduced-motion he holds still and does not
 * follow the pointer, but a tap still makes the sound and shows the face.
 *
 * interactive=false keeps the gaze and blinking but leaves taps alone — for
 * places where Obie already sits inside a link (the home card → wardrobe).
 */

export type Act =
  | "rest" | "pet" | "surprise" | "wag" | "tilt" | "cheer" | "perk"
  | "scratch" | "yawn" | "sniff" | "lookback" | "wander";

/**
 * Things he does on his own when nobody is asking anything of him (idle):
 * scratches behind an ear, yawns, sniffs the ground, looks over his shoulder,
 * wanders off out of frame and comes back. Uneven gaps, never two of the same
 * in a row, and wander only now and then — he should feel like he has a life,
 * not like a screensaver.
 */
const IDLE_ACTS: Act[] = ["scratch", "yawn", "sniff", "lookback", "perk", "wag", "scratch", "lookback", "wander"];

/** The order taps go through: mostly petting, with a surprise now and then. */
/** Each act's length (its longest animation), so the next one waits for it. */
const OBIE_ACT_MS: Partial<Record<Act, number>> = {
  pet: 1600, wag: 1400, tilt: 1800, cheer: 1900, surprise: 1400,
  scratch: 1900, yawn: 2000, sniff: 1600, lookback: 2200, perk: 1400, wander: 4400,
};

const TAP_ACTS: Act[] = ["pet", "wag", "pet", "tilt", "pet", "cheer", "pet", "surprise"];

const HEART = (
  <svg viewBox="0 0 16 16" className="h-full w-full" aria-hidden>
    <path
      d="M8 14.2 C3.2 10.8 1.2 8.4 1.2 5.6 1.2 3.4 2.9 1.8 5 1.8 6.3 1.8 7.4 2.5 8 3.5 8.6 2.5 9.7 1.8 11 1.8 13.1 1.8 14.8 3.4 14.8 5.6 14.8 8.4 12.8 10.8 8 14.2Z"
      fill="#E0915C"
      stroke="#7A3A1C"
      strokeWidth={1}
    />
  </svg>
);

export function LivingObie({
  className = "",
  act: initialAct = "rest",
  mood,
  interactive = true,
  cheerOnView = false,
  label,
  cue,
  idle = false,
  children,
}: {
  className?: string;
  act?: Act;
  mood?: "sleepy";
  interactive?: boolean;
  cheerOnView?: boolean;
  /** Accessible name when interactive (e.g. "Pet Obie"). */
  label?: string;
  /** Play an act from outside: a new `n` plays `act` once (e.g. after a gift opens). */
  cue?: { act: Act; n: number };
  /** Let him do small things on his own every so often (the home screen). */
  idle?: boolean;
  children?: ReactNode;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const { act, play, isBusy } = useActPlayer<Act>(wrap, initialAct, OBIE_ACT_MS, (a) => `obie-act-${a}`);
  const onScreen = useOnScreen(wrap);
  const [hearts, setHearts] = useState<{ id: number; dx: number; left: number }[]>([]);
  const taps = useRef(0);
  const heartId = useRef(0);

  const setGaze = useCallback((gx: number, gy: number) => {
    const el = wrap.current;
    if (!el) return;
    el.style.setProperty("--gx", gx.toFixed(3));
    el.style.setProperty("--gy", gy.toFixed(3));
  }, []);

  // Gaze: follow a mouse; on touch, look around now and then.
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = wrap.current;
    if (!el) return;
    const hover = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    let raf = 0;
    let lastX = 0;
    let lastY = 0;
    const lookAt = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.4;
      const reach = 420;
      const gx = Math.max(-1, Math.min(1, (x - cx) / reach));
      const gy = Math.max(-1, Math.min(1, (y - cy) / reach));
      setGaze(gx, gy);
    };
    if (hover) {
      const onMove = (e: PointerEvent) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (!raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            lookAt(lastX, lastY);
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
    // Touch: glance somewhere, hold it, come back — at uneven intervals —
    // and look at a finger that touches the screen.
    let t1 = 0;
    let t2 = 0;
    const glance = () => {
      setGaze(Math.random() * 1.6 - 0.8, Math.random() * 0.9 - 0.45);
      t2 = window.setTimeout(() => setGaze(0, 0), 900 + Math.random() * 900);
      t1 = window.setTimeout(glance, 3200 + Math.random() * 4200);
    };
    t1 = window.setTimeout(glance, 1800 + Math.random() * 2000);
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

  // Idle life: an act every 7–15 s, while the page is visible.
  useEffect(() => {
    if (!idle) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let last: Act | null = null;
    const next = () => {
      if (document.visibilityState === "visible") {
        let a: Act;
        do a = IDLE_ACTS[Math.floor(Math.random() * IDLE_ACTS.length)];
        while (a === last);
        last = a;
        // Something small on its own — but never on top of a tap's act.
        if (!isBusy() && onScreen.current) play(a);
      }
      timer = window.setTimeout(next, 7000 + Math.random() * 8000);
    };
    timer = window.setTimeout(next, 4500 + Math.random() * 3500);
    return () => window.clearTimeout(timer);
  }, [idle, play, isBusy, onScreen]);

  // An act asked for from outside.
  useEffect(() => {
    if (cue && cue.n > 0) play(cue.act);
  }, [cue?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  // One happy hop the first time he is seen.
  useEffect(() => {
    if (!cheerOnView) return;
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          play("cheer");
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [cheerOnView, play]);

  function onTap() {
    const next = TAP_ACTS[taps.current % TAP_ACTS.length];
    taps.current += 1;
    play(next);
    playPop();
    haptic("tap");
    if (next === "pet") {
      const n = 2 + Math.round(Math.random());
      const fresh = Array.from({ length: n }, (_, i) => ({
        id: ++heartId.current,
        dx: Math.round((i - (n - 1) / 2) * 18 + (Math.random() * 10 - 5)),
        left: 38 + Math.round(Math.random() * 24),
      }));
      setHearts((h) => [...h.slice(-6), ...fresh]);
      window.setTimeout(() => setHearts((h) => h.filter((x) => !fresh.some((f) => f.id === x.id))), 1200);
    }
  }

  const drawing = (
    <ObieFront
      className={`h-full w-full obie-act-${act} ${mood ? `obie-mood-${mood}` : ""}`}
    >
      {children}
    </ObieFront>
  );

  return (
    <div ref={wrap} className={`relative ${className}`}>
      {interactive ? (
        <button type="button" onClick={onTap} aria-label={label} className="press-in block h-full w-full cursor-pointer touch-manipulation">
          {drawing}
        </button>
      ) : (
        drawing
      )}
      {hearts.map((h) => (
        <span
          key={h.id}
          aria-hidden
          className="obie-heart"
          style={{ left: `${h.left}%`, top: "18%", ["--dx" as string]: `${h.dx}px` }}
        >
          {HEART}
        </span>
      ))}
    </div>
  );
}
