"use client";

import { useEffect } from "react";
import { ObieRig } from "@/components/ObieRig";
import { playSaveCelebration } from "@/lib/sfx";

/**
 * Obie runs in, leaves a footprint, and hops for joy once the diary is safely
 * stored — the same footprint the walk on the dashboard gains for it.
 *
 * Mount it when the save lands and leave it there. The animation is a one-shot
 * that ends at opacity 0, so there is no timer to set, no state to hold and
 * nothing to unmount — after 2.9s it is an inert, invisible node. Re-running it
 * is a matter of the caller remounting it (keyed on the saved id).
 *
 * Used in two places: /write after a correction is saved, and /diary/[id] when
 * "just save" or "ask the community" lands there (see SavedArrival).
 *
 * ── Why the top and not the bottom ────────────────────────────────────────
 * He used to sit at bottom-24 and landed on top of the footer disclaimer —
 * "AI corrections may not be perfect…" — which is the one piece of text on the
 * page that should never be covered. That was not a tuning problem: the footer
 * is the last thing in <main>, so anything pinned to the bottom of the viewport
 * meets it the moment the page is scrolled to the end, and a correction is long
 * enough that the end is where people are.
 *
 * The top-right is out of the footer's reach by construction, and is where a
 * confirmation is expected to appear anyway. The offset is measured from
 * env(safe-area-inset-top) so a notch pushes him down with the header rather
 * than under it, and z-10 keeps him beneath the sticky header at z-20 — if the
 * two ever meet, the header should win.
 *
 * ── Drawing and motion ────────────────────────────────────────────────────
 * The walk's vector Obie (ObieRig), mirrored to face left because he runs in
 * from the right edge. The wrapper (.obie-arrive) carries him in and fades him
 * out; the parts inside run, stamp and hop — see "The save celebration" in
 * globals.css. With sound on, footfalls, the footprint's pop and the arrival
 * chime play in time (lib/sfx.ts).
 *
 * Decorative, and only decorative. The save is already stated in words next to
 * the heading ("✓ Saved"), so this is aria-hidden rather than a second
 * announcement of the same fact. pointer-events-none because it floats over the
 * page and must never take a tap meant for what is under it.
 */
export function SaveCelebration() {
  useEffect(() => {
    playSaveCelebration({
      reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true,
    });
  }, []);

  return (
    <div
      aria-hidden
      className="obie-arrive obie-save pointer-events-none fixed right-4 z-10 lg:right-8"
      style={{ top: "calc(env(safe-area-inset-top) + 5rem)" }}
    >
      <div className="relative h-28 w-28 -scale-x-100 drop-shadow-[0_6px_12px_rgba(35,61,48,0.18)]">
        {/* Dust kicked up behind him while he runs (behind = right, so left
            inside this mirrored box). */}
        <span className="obie-save-dust obie-save-dust-1 absolute bottom-2 left-1 block h-2.5 w-2.5 rounded-full bg-sand" />
        <span className="obie-save-dust obie-save-dust-2 absolute bottom-3 left-4 block h-2 w-2 rounded-full bg-sand" />
        <span className="obie-save-dust obie-save-dust-3 absolute bottom-1.5 left-6 block h-1.5 w-1.5 rounded-full bg-sand" />
        {/* The footprint he leaves behind him (left in this mirrored box). */}
        <span className="obie-save-paw walk-paw-ghost-solid absolute bottom-0 left-2 block h-4 w-4" />
        <ObieRig className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
