"use client";

import { useEffect } from "react";
import { isSfxOn, primeSfx } from "@/lib/sfx";

/**
 * Keeps the sound-effects AudioContext awake on iOS — see lib/sfx.ts.
 *
 * Renders nothing. Listens to every pointerdown for the life of the app and,
 * while sound is on, wakes the context inside that gesture. Every tap rather
 * than the first: the context can be suspended again by backgrounding or by a
 * recording, and the next tap is what brings it back. With sound off it does
 * nothing at all, so no AudioContext is ever created for most learners.
 */
export function SoundUnlock() {
  useEffect(() => {
    const onDown = () => {
      if (isSfxOn()) primeSfx();
    };
    window.addEventListener("pointerdown", onDown, { capture: true, passive: true });
    return () => window.removeEventListener("pointerdown", onDown, { capture: true });
  }, []);
  return null;
}
