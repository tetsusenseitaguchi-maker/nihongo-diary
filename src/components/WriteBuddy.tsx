"use client";

import { useEffect, useRef, useState } from "react";
import { ObieFront } from "@/components/ObieFront";

/**
 * A small Obie beside the character count on /write, keeping the learner
 * company. When they pause after writing more he wags; when the text passes
 * 50, 100 and 200 characters he cheers, once each. He never moves while the
 * learner is typing — a pause is the moment to notice, not every keystroke.
 * Decorative (aria-hidden via ObieFront).
 */
const CHEER_AT = [50, 100, 200];
const PAUSE_MS = 700;

export function WriteBuddy({ len }: { len: number }) {
  const [act, setAct] = useState<{ kind: "rest" | "wag" | "cheer"; n: number }>({ kind: "rest", n: 0 });
  const lastLen = useRef(len);
  const cheered = useRef(new Set<number>(CHEER_AT.filter((c) => len >= c)));

  useEffect(() => {
    if (len <= lastLen.current) {
      lastLen.current = len;
      return;
    }
    const id = window.setTimeout(() => {
      const milestone = CHEER_AT.find((c) => len >= c && !cheered.current.has(c));
      if (milestone) cheered.current.add(milestone);
      setAct((a) => ({ kind: milestone ? "cheer" : "wag", n: a.n + 1 }));
      lastLen.current = len;
    }, PAUSE_MS);
    return () => window.clearTimeout(id);
  }, [len]);

  return <ObieFront key={act.n} className={`h-9 w-9 shrink-0 obie-act-${act.kind}`} />;
}
