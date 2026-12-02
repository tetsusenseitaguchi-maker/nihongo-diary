"use client";

import { useEffect, useState } from "react";
import { useT } from "@/contexts/locale";
import { isSfxOn, playSfxPreview, primeSfx, setSfxOn } from "@/lib/sfx";

/**
 * "Sound effects", per device — see lib/sfx.ts for why it is not on profiles.
 *
 * Starts off on the server render and reads the stored value after mount, so
 * the HTML never disagrees with hydration. Turning it on happens inside a tap,
 * which is also what lets iOS start the AudioContext; the preview pop is the
 * learner hearing what they just turned on.
 */
export function SoundEffectsToggle() {
  const t = useT();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isSfxOn());
  }, []);

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    setSfxOn(next);
    if (next) {
      primeSfx();
      // resume() settles a moment after the tap; the pop waits for it.
      setTimeout(playSfxPreview, 60);
    }
  }

  return (
    <div className="flex items-start justify-between gap-4">
      <span id="sound-effects-label" className="text-sm font-medium text-ink">
        {t("profile.sound.toggle")}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-labelledby="sound-effects-label"
        onClick={toggle}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
          enabled ? "border-moss/50 bg-moss-600" : "border-line bg-mint/60"
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-paper shadow transition-transform ${
            enabled ? "translate-x-6" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
