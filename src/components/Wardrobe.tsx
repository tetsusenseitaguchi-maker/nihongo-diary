"use client";

import { useEffect, useState } from "react";
import { ObieFront } from "@/components/ObieFront";
import { useT } from "@/contexts/locale";
import { playPop } from "@/lib/sfx";
import { OUTFITS, OUTFIT_KEY, type OutfitId } from "@/lib/wardrobe";

/**
 * Obie's wardrobe, on the stamp book page: every outfit as a small Obie
 * wearing it (data-outfit-preview), locked ones greyed with how many diaries
 * are left. Choosing one dresses Obie everywhere in the app on this device.
 */
export function Wardrobe({ total }: { total: number }) {
  const t = useT();
  const [current, setCurrent] = useState<OutfitId>("season");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(OUTFIT_KEY) as OutfitId | null;
      if (saved && OUTFITS.some((o) => o.id === saved)) setCurrent(saved);
    } catch {
      // stays seasonal
    }
  }, []);

  function wear(id: OutfitId) {
    playPop();
    setCurrent(id);
    try {
      window.localStorage.setItem(OUTFIT_KEY, id);
    } catch {
      // only for this visit
    }
    if (id === "season") delete document.documentElement.dataset.outfit;
    else document.documentElement.dataset.outfit = id;
  }

  return (
    <section aria-label={t("wardrobe.title")} className="rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-7">
      <h2 className="font-serif text-xl font-bold text-pine">{t("wardrobe.title")}</h2>
      <p className="mt-1 text-sm text-ink/70">{t("wardrobe.hint")}</p>
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {OUTFITS.map((o) => {
          const open = total >= o.at;
          const on = current === o.id;
          return (
            <li key={o.id}>
              <button
                type="button"
                disabled={!open}
                aria-pressed={on}
                onClick={() => wear(o.id)}
                className={`press-in flex w-full flex-col items-center rounded-2xl border-2 px-1 pb-2 pt-1 transition-colors ${
                  on ? "border-pine bg-mint/50" : "border-line bg-paper enabled:hover:border-moss"
                } disabled:cursor-not-allowed`}
              >
                <span data-outfit-preview={o.id} className={open ? "" : "opacity-30 grayscale"}>
                  <ObieFront className="h-20 w-auto" />
                </span>
                <span className="mt-0.5 text-xs font-semibold text-pine">{t(`wardrobe.item.${o.id}`)}</span>
                <span className="text-[11px] text-muted">
                  {on ? t("wardrobe.wearing") : open ? " " : t("wardrobe.locked", { n: o.at - total })}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
