"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/contexts/locale";
import { Furigana } from "@/components/Furigana";
import { ObieFront } from "@/components/ObieFront";
import { playWalkArrival } from "@/lib/sfx";
import type { ReplayPlace } from "@/components/WalkReplay";
import { OUTFITS } from "@/lib/wardrobe";

/**
 * "You reached Ōdōri Park!" — shown once, on the day the diary count lands on
 * a destination, right after the walk's arrival step (WalkArrival decides).
 * The place's picture pops up large with confetti, and Obie cheers. Escape,
 * a tap outside or the button closes it.
 */
export function PlaceReached({ place, onClose }: { place: ReplayPlace; onClose: () => void }) {
  const t = useT();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    playWalkArrival({ reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const [before, after = ""] = t("dashboard.walk.arrived").split("{place}");
  const newOutfit = OUTFITS.find((o) => o.at > 0 && o.at === place.at);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("dashboard.walk.arrivedAria")}
      className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="quiz-card-in relative w-full max-w-sm overflow-hidden rounded-[var(--radius-card)] bg-paper px-6 pb-6 pt-8 text-center shadow-xl">
        {/* Confetti: a dozen pieces falling from the top, once. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-full">
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              className="place-confetti absolute top-0 block h-2.5 w-1.5 rounded-sm"
              style={{
                left: `${6 + ((i * 37) % 88)}%`,
                background: ["#e0915c", "#5b8a6f", "#f2c14e", "#e46a6a"][i % 4],
                animationDelay: `${(i % 7) * 70}ms`,
                ["--drift" as string]: `${((i % 5) - 2) * 14}px`,
              }}
            />
          ))}
        </div>
        {place.art ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={place.art} alt="" width={120} height={120} className="place-pop relative mx-auto block" />
        ) : (
          <span className="walk-sign place-pop relative mx-auto block h-28 w-28" />
        )}
        <p className="relative mt-3 font-serif text-2xl font-bold leading-snug text-pine">
          {before}
          <Furigana text={place.name} />
          {after}
        </p>
        <p className="relative mt-1 text-sm text-ink/75">{t("dashboard.walk.replayNth", { n: place.at })}</p>
        {/* A place that unlocks an outfit says so, with the way to try it on. */}
        {newOutfit && (
          <a
            href="/stamps#wardrobe"
            className="press-in relative mt-3 flex items-center justify-center gap-2 rounded-2xl border border-apricot/40 bg-tint-sand px-3 py-2 text-sm font-semibold text-pine"
          >
            <span aria-hidden data-outfit-preview={newOutfit.id}>
              <ObieFront className="h-10 w-auto" />
            </span>
            {t("wardrobe.unlocked", { item: t(`wardrobe.item.${newOutfit.id}`) })}
          </a>
        )}
        <div className="relative mt-4 flex items-end justify-center gap-3">
          <ObieFront className="obie-act-cheer h-16 w-16" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="press-in mb-2 rounded-full bg-pine px-6 py-2.5 text-sm font-bold text-cream"
          >
            {t("dashboard.walk.arrivedOk")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
