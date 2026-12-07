"use client";

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";

/**
 * Plays one-shot CSS "acts" on a living character (Obie, the avatar) the
 * smooth way:
 *
 *   · No remount. The drawing stays mounted; to replay an act, its class is
 *     taken off and put back after a style flush, which restarts the CSS
 *     animations in place. (Remounting the whole SVG on every act cost a
 *     dropped frame or two on phones, right at the start of the motion.)
 *   · No cutting in. An act that comes while another is still playing waits
 *     for it to finish (only the latest one waits), so a pose never snaps
 *     back to the start halfway through. The caller still answers the tap at
 *     once (sound, haptic, hearts) — only the motion waits its turn.
 *
 * `durations` is each act's length in ms (roughly its longest animation).
 * `selector(act)` finds the element that carries the act class inside `root`.
 */
export function useActPlayer<A extends string>(
  root: RefObject<HTMLElement | null>,
  initial: A,
  durations: Partial<Record<A, number>>,
  cls: (act: A) => string,
) {
  const [act, setAct] = useState<A>(initial);
  const [run, setRun] = useState(0);
  const busyUntil = useRef(0);
  const pending = useRef<A | null>(null);
  const timer = useRef(0);

  const start = useCallback(
    (next: A) => {
      busyUntil.current = performance.now() + (durations[next] ?? 1600);
      setAct(next);
      setRun((r) => r + 1);
    },
    [durations],
  );

  /** Play now if free; otherwise after the current act (latest request wins). */
  const play = useCallback(
    (next: A) => {
      const wait = busyUntil.current - performance.now();
      if (wait <= 0) {
        start(next);
        return;
      }
      pending.current = next;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        const p = pending.current;
        pending.current = null;
        if (p) start(p);
      }, wait + 40);
    },
    [start],
  );

  const isBusy = useCallback(() => busyUntil.current > performance.now(), []);

  // Replay in place: the class is already on (React set it); take it off,
  // flush styles, put it back — the animations start from the top.
  useLayoutEffect(() => {
    if (run === 0) return;
    const el = root.current?.querySelector<Element>(`.${cls(act)}`);
    if (!el) return;
    const c = cls(act);
    el.classList.remove(c);
    void el.getBoundingClientRect();
    el.classList.add(c);
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => () => window.clearTimeout(timer.current), []);

  return { act, play, isBusy };
}
