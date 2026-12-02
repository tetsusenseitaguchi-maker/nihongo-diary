"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/contexts/locale";
import { Furigana } from "@/components/Furigana";
import { ObieRig } from "@/components/ObieRig";
import { playPop, playWalkArrival } from "@/lib/sfx";

/**
 * "Replay the walk": the whole of Obie's walk in about ten seconds, from the
 * front door to where he is today. The road scrolls under him at a steady
 * pace (one footprint per diary), and each place he passes pops up with its
 * picture and name. At the end he hops, and the card says how far he has come
 * and how far the next place is.
 *
 * Opened from a button on the walk card (ObieWalk). Only the learner's own
 * counts are involved — places come from lib/walk's DESTINATIONS, worked out
 * on the server — so nothing is fetched. With reduced motion the walk is
 * skipped and the places reached are listed instead. Escape or the close
 * button ends it.
 */

export interface ReplayPlace {
  at: number;
  name: string;
  art: string | null;
}

const STEP = 26; // px per diary on the replay road
const ROAD_Y = 150;

export function WalkReplay({
  total,
  places,
  next,
}: {
  total: number;
  /** Places already reached, in order. */
  places: ReplayPlace[];
  /** The next place ahead, if any. */
  next: ReplayPlace | null;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  if (total === 0) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="press-in inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-moss-600 transition-colors hover:border-moss hover:text-pine"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M8 5.5v13l10.5-6.5z" />
        </svg>
        {t("dashboard.walk.replay")}
      </button>
      {open && <ReplayDialog total={total} places={places} next={next} onClose={() => setOpen(false)} />}
    </>
  );
}

function ReplayDialog({
  total,
  places,
  next,
  onClose,
}: {
  total: number;
  places: ReplayPlace[];
  next: ReplayPlace | null;
  onClose: () => void;
}) {
  const t = useT();
  const sceneRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const animRef = useRef<Animation | null>(null);
  const timersRef = useRef<number[]>([]);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<"walking" | "done">("walking");
  const [shown, setShown] = useState<ReplayPlace | null>(null);

  const duration = Math.min(10_000, Math.max(3_000, total * 110));

  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  function finish() {
    clearTimers();
    animRef.current?.finish();
    setShown(null);
    setPhase("done");
  }

  // One walk per run: the world slides left under Obie, who stays at the
  // centre; each place pops up as it reaches him.
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
    setPhase("walking");
    setShown(null);
    if (reduce) {
      setPhase("done");
      return;
    }
    const scene = sceneRef.current;
    const world = worldRef.current;
    if (!scene || !world) return;
    const centre = scene.clientWidth / 2;
    const anim = world.animate(
      [{ transform: `translateX(${centre}px)` }, { transform: `translateX(${centre - total * STEP}px)` }],
      { duration, easing: "linear", fill: "forwards" },
    );
    animRef.current = anim;
    for (const p of places) {
      timersRef.current.push(
        window.setTimeout(() => {
          setShown(p);
          playPop();
        }, (p.at / total) * duration),
      );
    }
    anim.onfinish = () => {
      setShown(null);
      setPhase("done");
      playWalkArrival({ reducedMotion: false });
    };
    return () => {
      clearTimers();
      anim.cancel();
    };
    // A new run restarts it; the counts do not change while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // Escape closes; focus starts on the close button; the page behind does not scroll.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const remaining = next ? next.at - total : 0;
  const [beforePlace, afterPlace = ""] = next
    ? t(remaining === 1 ? "dashboard.walk.toNextOne" : "dashboard.walk.toNext", { n: remaining }).split("{place}")
    : ["", ""];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("dashboard.walk.replayTitle")}
      className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="quiz-card-in w-full max-w-lg overflow-hidden rounded-[var(--radius-card)] bg-paper shadow-xl">
        <div className="flex items-center justify-between px-5 pt-4">
          <h2 className="font-serif text-lg font-bold text-pine">{t("dashboard.walk.replayTitle")}</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("dashboard.walk.replayClose")}
            className="grid h-10 w-10 place-items-center rounded-full text-ink/60 hover:bg-mint/50 hover:text-pine"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* The scene: the road and everything on it move; Obie stays put. */}
        <div ref={sceneRef} className="relative mt-2 h-[190px] overflow-hidden" aria-hidden>
          <div ref={worldRef} className="absolute inset-y-0 left-0" style={{ width: total * STEP + 400, transform: "translateX(50%)" }}>
            <div
              className="absolute left-[-400px] right-0 rounded-full"
              style={{ top: ROAD_Y, height: 14, background: "var(--walk-autumn, #f2dcc2)" }}
            />
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className="walk-paw absolute block h-9"
                style={{ left: i * STEP + 2, width: STEP - 4, top: ROAD_Y - 11 + (i % 2 ? 4 : -4) }}
              />
            ))}
            {/* A place close behind the one before it is drawn higher, so
                their names do not overlap (玄関 and 電柱 are one diary apart). */}
            {places.map((p, i) => (
              <ReplayMark key={p.at} place={p} opacity={1} raised={i % 2 === 1 && p.at - places[i - 1].at < 4} />
            ))}
            {next && <ReplayMark place={next} opacity={0.45} />}
          </div>
          <span
            className={`absolute ${phase === "walking" ? "obie-rig-walk-loop" : "obie-act-hop"}`}
            style={{ left: "50%", top: ROAD_Y - 58, transform: "translateX(-48%)" }}
          >
            <ObieRig key={`${run}-${phase}`} />
          </span>

          {shown && (
            <div key={shown.at} className="replay-pop absolute left-1/2 top-2 flex items-center gap-2 rounded-2xl bg-pine px-3 py-2 text-cream shadow-lg">
              {shown.art && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shown.art} alt="" width={36} height={36} className="rounded-lg bg-cream/90 p-0.5" />
              )}
              <span className="leading-tight">
                <Furigana text={shown.name} className="block font-jp text-sm font-bold" />
                <span className="text-[11px] text-cream/75">{t("dashboard.walk.replayNth", { n: shown.at })}</span>
              </span>
            </div>
          )}
        </div>

        <div className="min-h-[96px] px-5 pb-5">
          {phase === "walking" ? (
            <div className="flex justify-end">
              <button type="button" onClick={finish} className="px-2 py-1.5 text-sm text-muted hover:text-pine">
                {t("dashboard.walk.replaySkip")}
              </button>
            </div>
          ) : (
            <div className="quiz-q-in space-y-3">
              <p className="font-serif text-2xl font-bold text-pine">{t("dashboard.walk.replayDone", { n: total })}</p>
              {next && (
                <p className="text-sm text-ink/80">
                  {beforePlace}
                  <Furigana text={next.name} className="font-jp font-semibold text-pine" />
                  {afterPlace}
                </p>
              )}
              {places.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label={t("dashboard.walk.replayTitle")}>
                  {places.map((p) => (
                    <li key={p.at} className="rounded-full bg-mint px-2.5 py-1 text-xs text-pine">
                      <Furigana text={p.name} className="font-jp font-semibold" />
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRun((n) => n + 1)}
                  className="press-in rounded-full border-[1.5px] border-moss/40 px-4 py-2 text-sm font-bold text-pine hover:bg-mint/40"
                >
                  {t("dashboard.walk.replayAgain")}
                </button>
                <button type="button" onClick={onClose} className="press-in rounded-full bg-pine px-5 py-2 text-sm font-bold text-cream">
                  {t("dashboard.walk.replayClose")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ReplayMark({ place, opacity, raised = false }: { place: ReplayPlace; opacity: number; raised?: boolean }) {
  return (
    <div
      className="absolute flex w-20 -translate-x-1/2 flex-col items-center"
      style={{ left: place.at * STEP - STEP / 2, top: ROAD_Y - 64 - (raised ? 26 : 0), opacity }}
    >
      <Furigana text={place.name} className="mb-0.5 whitespace-nowrap font-jp text-[11px] font-semibold leading-none text-pine" />
      {place.art ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={place.art} alt="" width={44} height={44} className="block" />
      ) : (
        <span className="walk-sign block h-11 w-11" />
      )}
    </div>
  );
}
