"use client";

import { useEffect, useState } from "react";
import { ObieFront } from "@/components/ObieFront";
import { useT } from "@/contexts/locale";
import { playPop } from "@/lib/sfx";
import { readOwnedGifts } from "@/lib/gifts";
import { FACES, OUTFITS, readFace, readOutfit, saveFace, saveOutfit, type FaceId, type OutfitId } from "@/lib/wardrobe";

/**
 * Obie's wardrobe, on the stamp book page: every outfit as a small Obie
 * wearing it (data-outfit-preview), and below it the face slot (glasses),
 * worn together with any outfit. Walk outfits open with the diary count;
 * gift items open when Obie's gift box has given them (lib/gifts.ts) — the
 * page works that out and passes the ids in `gifts`. Locked tiles say how to
 * get them. Choosing one dresses Obie everywhere in the app on this device.
 */
export function Wardrobe({
  total,
  gifts = [],
  treats = 0,
  collected,
  giftTotal,
  nextKind,
}: {
  total: number;
  gifts?: string[];
  treats?: number;
  /** Gifts owned so far, of giftTotal (lib/gifts.ts GIFT_ITEMS). */
  collected?: number;
  giftTotal?: number;
  /** What kind of thing the next gift is (lib/gifts.ts kindOf) — null once all are in. */
  nextKind?: string | null;
}) {
  const t = useT();
  const [current, setCurrent] = useState<OutfitId>("season");
  const [face, setFace] = useState<FaceId>("none");
  // Server count, plus anything unwrapped on this device since this page was
  // rendered (lib/gifts.ts readOwnedGifts).
  const [local, setLocal] = useState<string[]>([]);
  const owned = new Set([...gifts, ...local]);

  useEffect(() => {
    setCurrent(readOutfit());
    setFace(readFace());
    setLocal(readOwnedGifts());
  }, []);

  function wear(id: OutfitId) {
    playPop();
    setCurrent(id);
    saveOutfit(id);
  }
  function wearFace(id: FaceId) {
    playPop();
    setFace(id);
    saveFace(id);
  }

  const tile = (on: boolean) =>
    `press-in flex w-full flex-col items-center rounded-2xl border-2 px-1 pb-2 pt-1 transition-colors ${
      on ? "border-pine bg-mint/50" : "border-line bg-paper enabled:hover:border-moss"
    } disabled:cursor-not-allowed`;

  return (
    <section id="wardrobe" aria-label={t("wardrobe.title")} className="scroll-mt-20 rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-7">
      <h2 className="font-serif text-xl font-bold text-pine">{t("wardrobe.title")}</h2>
      <p className="mt-1 text-sm text-ink/70">{t("wardrobe.hint")}</p>

      {/* How far through Obie's gift box, and a hint at the next one. */}
      {giftTotal ? (
        <div className="mt-4 rounded-2xl bg-tint-sand/70 px-4 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-ink">🎁 {t("gift.progress")}</p>
            <p className="font-serif text-lg font-bold tabular-nums text-pine">
              {Math.min(collected ?? 0, giftTotal)}
              <span className="text-sm font-semibold text-muted"> / {giftTotal}</span>
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper" role="presentation">
            <div
              className="gift-progress h-full rounded-full bg-apricot"
              style={{ width: `${Math.round((Math.min(collected ?? 0, giftTotal) / giftTotal) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            {nextKind ? t("gift.next", { kind: t(`gift.kind.${nextKind}`) }) : t("gift.allCollected")}
          </p>
        </div>
      ) : null}
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {OUTFITS.map((o) => {
          const open = o.gift ? owned.has(o.id) : total >= o.at;
          const on = current === o.id;
          return (
            <li key={o.id}>
              <button type="button" disabled={!open} aria-pressed={on} onClick={() => wear(o.id)} className={tile(on)}>
                <span data-outfit-preview={o.id} className={open ? "" : "opacity-30 grayscale"}>
                  <ObieFront className="h-20 w-auto" />
                </span>
                <span className="mt-0.5 text-xs font-semibold text-pine">{open || !o.gift ? t(`wardrobe.item.${o.id}`) : "？？？"}</span>
                <span className="text-[11px] text-muted">
                  {on
                    ? t("wardrobe.wearing")
                    : open
                      ? " "
                      : o.gift
                        ? `🎁 ${t("wardrobe.fromGift")}`
                        : t("wardrobe.locked", { n: o.at - total })}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* The face slot: glasses, worn together with the outfit above. */}
      <h3 className="mt-6 font-serif text-lg font-bold text-pine">{t("wardrobe.faceTitle")}</h3>
      <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
        {FACES.map((f) => {
          const open = f === "none" || owned.has(f);
          const on = face === f;
          return (
            <li key={f}>
              <button type="button" disabled={!open} aria-pressed={on} onClick={() => wearFace(f)} className={tile(on)}>
                <span data-face-preview={f} className={open ? "" : "opacity-30 grayscale"}>
                  <ObieFront className="h-20 w-auto" />
                </span>
                <span className="mt-0.5 text-xs font-semibold text-pine">{open ? t(`wardrobe.face.${f}`) : "？？？"}</span>
                <span className="text-[11px] text-muted">{on ? t("wardrobe.wearing") : open ? " " : `🎁 ${t("wardrobe.fromGift")}`}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {treats > 0 && (
        <p className="mt-5 rounded-xl bg-tint-sand px-3 py-2 text-sm text-ink/80">
          🦴 {t("wardrobe.treats", { n: treats })}
        </p>
      )}
    </section>
  );
}
