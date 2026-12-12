"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One number turning over to the next, like a flip counter: `from` slides up
 * and out, `to` comes up from below. Waits `delay` ms after `go`. When the two
 * are the same it just shows the number.
 */
export function RollNumber({ from, to, go, delay, onRoll }: { from: number; to: number; go: boolean; delay: number; onRoll?: () => void }) {
  const [rolled, setRolled] = useState(false);
  const rollRef = useRef(onRoll);
  rollRef.current = onRoll;
  useEffect(() => {
    if (!go || from === to) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setRolled(true);
      return;
    }
    const id = window.setTimeout(() => {
      setRolled(true);
      rollRef.current?.();
    }, delay);
    return () => window.clearTimeout(id);
  }, [go, from, to, delay]);
  if (from === to) return <>{to}</>;
  return (
    <span className="roll-num inline-grid overflow-hidden align-bottom">
      <span aria-hidden className={`[grid-area:1/1] text-center ${rolled ? "roll-out" : ""}`}>{from}</span>
      <span className={`[grid-area:1/1] text-center ${rolled ? "roll-in" : "translate-y-full"}`}>{to}</span>
    </span>
  );
}
