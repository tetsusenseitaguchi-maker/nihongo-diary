"use client";

import { useEffect, useState } from "react";
import { useT } from "@/contexts/locale";
import {
  SFX_THEMES,
  getSfxTheme,
  isSfxOn,
  playSfxPreview,
  playThemePreview,
  primeSfx,
  setSfxOn,
  setSfxTheme,
  type SfxTheme,
} from "@/lib/sfx";
import { haptic, isHapticsOn, setHapticsOn } from "@/lib/haptics";

const THEME_EMOJI: Record<SfxTheme, string> = {
  paw: "🐾",
  stamp: "🖋️",
  bubble: "🫧",
};

/**
 * "Sound effects", per device — see lib/sfx.ts for why it is not on profiles.
 *
 * Starts off on the server render and reads the stored value after mount, so
 * the HTML never disagrees with hydration. Turning it on happens inside a tap,
 * which is also what lets iOS start the AudioContext; the preview pop is the
 * learner hearing what they just turned on.
 *
 * Once on, the three sound sets appear underneath; tapping one picks it and
 * plays it, so choosing is listening.
 */
export function SoundEffectsToggle() {
  const t = useT();
  const [enabled, setEnabled] = useState(false);
  const [theme, setTheme] = useState<SfxTheme>("paw");

  const [buzz, setBuzz] = useState(true);

  useEffect(() => {
    setBuzz(isHapticsOn());
    setEnabled(isSfxOn());
    setTheme(getSfxTheme());
  }, []);

  function pick(next: SfxTheme) {
    setTheme(next);
    setSfxTheme(next);
    primeSfx();
    setTimeout(() => playThemePreview(next), 60);
  }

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

  function toggleBuzz() {
    const next = !buzz;
    setBuzz(next);
    setHapticsOn(next);
    // Feel what you just turned on.
    if (next) haptic("success");
  }

  return (
    <div>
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
            className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-paper shadow switch-thumb ${
              enabled ? "translate-x-6" : "translate-x-0"
            }`}
          />
        </button>
      </div>
      {enabled && (
        <div
          role="radiogroup"
          aria-label={t("profile.sound.theme")}
          className="guide-in mt-3 grid grid-cols-3 gap-2"
        >
          {SFX_THEMES.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={theme === k}
              onClick={() => pick(k)}
              className={`press-in flex flex-col items-center gap-0.5 rounded-xl border-[1.5px] px-2 py-2 text-center transition-colors ${
                theme === k
                  ? "border-moss bg-mint/60"
                  : "border-line bg-paper hover:border-moss/60"
              }`}
            >
              <span aria-hidden className="text-xl leading-none">
                {THEME_EMOJI[k]}
              </span>
              <span className="font-jp text-sm font-semibold text-ink">
                {t(`profile.sound.theme.${k}`)}
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="mt-4 flex items-start justify-between gap-4">
        <span id="haptics-label" className="text-sm font-medium text-ink">
          {t("profile.haptics.toggle")}
          <span className="mt-0.5 block text-xs font-normal text-muted">{t("profile.haptics.hint")}</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={buzz}
          aria-labelledby="haptics-label"
          onClick={toggleBuzz}
          className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
            buzz ? "border-moss/50 bg-moss-600" : "border-line bg-mint/60"
          }`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-paper shadow switch-thumb ${
              buzz ? "translate-x-6" : "translate-x-0"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
