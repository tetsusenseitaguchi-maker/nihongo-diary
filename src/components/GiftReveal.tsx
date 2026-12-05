"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Furigana } from "@/components/Furigana";
import { LivingObie } from "@/components/LivingObie";
import { ObieGiftBox } from "@/components/ObieGiftBox";
import { useT } from "@/contexts/locale";
import type { ObieCard, Rarity } from "@/lib/obie-cards";
import { playGiftOpen } from "@/lib/sfx";

/**
 * Obie's gift, full screen (2026-12-05) — the Duolingo-style moment.
 *
 * Three beats, all on one dark stage so nothing on the page competes:
 *   1. present — Obie lifts the box up toward you and bobs it ("どうぞ").
 *      Tap him, or the button, to open.
 *   2. opening — the box shakes harder and harder and the lid flies off.
 *   3. reveal  — the card springs out of the box in front of a slow turn of
 *      light rays and a burst of sparks; Obie reacts to what came out.
 *
 * Portalled to <body> so no transformed ancestor can trap the fixed layer,
 * scroll locked underneath, Escape closes, focus starts on the button.
 * Under reduced motion the beats still happen, without the movement.
 */

const AFTER: Record<Rarity, string> = {
  common: "はい、どうぞ！",
  rare: "わあ、レアだ！",
  special: "とくべつなカードだ！",
};
const RARITY_STYLE: Record<Rarity, string> = {
  common: "bg-mint text-pine",
  rare: "bg-apricot text-white",
  special: "bg-[#E3B341] text-[#4E2112]",
};
/** The card's frame, by rarity: green, apricot, gold. */
const FRAME: Record<Rarity, string> = { common: "#5E9E7A", rare: "#E0915C", special: "#E3B341" };
const CONFETTI = ["#E0915C", "#F5D46B", "#BFE3CC", "#FAFAFA", "#5E9E7A", "#F2B48A"];
const BURST_COLOR: Record<Rarity, string> = { common: "#BFE3CC", rare: "#F2B48A", special: "#F5D46B" };

type Stage = "present" | "opening" | "reveal";

export function GiftReveal({
  card,
  isNew,
  onOpened,
  onClose,
}: {
  card: ObieCard;
  isNew: boolean;
  /** Called once, when the card is out (to remember it was opened). */
  onOpened: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const [stage, setStage] = useState<Stage>("present");
  const button = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    button.current?.focus();
  }, [stage, mounted]);

  function open() {
    if (stage !== "present") return;
    setStage("opening");
    window.setTimeout(() => {
      setStage("reveal");
      onOpened();
      playGiftOpen(card.rarity);
    }, 820);
  }

  if (!mounted) return null;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t("gift.title")} className="gift-stage fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-pine px-6 text-center">
      {/* Light rays behind everything, turning slowly; brighter once the card is out. */}
      <div aria-hidden className={`gift-rays pointer-events-none absolute left-1/2 top-[42%] h-[150vmax] w-[150vmax] ${stage === "reveal" ? "gift-rays-on" : ""}`} />

      {stage !== "reveal" ? (
        <>
          {/* A few small lights twinkling around him while he waits. */}
          {[
            [18, 30, 0],
            [80, 26, 600],
            [12, 62, 1100],
            [86, 58, 300],
            [28, 78, 900],
            [72, 80, 1400],
          ].map(([x, y, d]) => (
            <span
              key={`${x}-${y}`}
              aria-hidden
              className="gift-twinkle pointer-events-none absolute"
              style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}ms` }}
            />
          ))}
          <p className="gift-title-in relative font-jp text-2xl font-bold text-cream">
            <Furigana text="オビからプレゼント！" />
          </p>
          <p className="relative mt-1 text-sm text-cream/70">{t("gift.tapToOpen")}</p>
          <button type="button" onClick={open} aria-label={t("gift.open")} className="relative mt-6 block touch-manipulation">
            <LivingObie
              className={`h-64 w-64 ${stage === "present" ? "gift-offer" : "gift-offer gift-opening"}`}
              interactive={false}
              act="perk"
            >
              <ObieGiftBox />
            </LivingObie>
          </button>
          <button
            ref={button}
            type="button"
            onClick={open}
            disabled={stage !== "present"}
            className="press-in relative mt-6 rounded-full bg-cream px-8 py-3 text-base font-bold text-pine shadow-lift disabled:opacity-60"
          >
            {t("gift.open")}
          </button>
        </>
      ) : (
        <>
          {/* Sparks out from behind the card. */}
          <span aria-hidden className="obie-burst" style={{ left: "50%", top: "34%", color: BURST_COLOR[card.rarity], ["--burst" as string]: "150px" }}>
            {Array.from({ length: 16 }, (_, i) => (
              <i key={i} style={{ ["--a" as string]: `${i * 22.5}deg` }} />
            ))}
          </span>
          {card.rarity !== "common" && (
            <span aria-hidden className="obie-burst" style={{ left: "50%", top: "34%", color: "#FFF6E0", ["--burst" as string]: "95px", animationDelay: "220ms" }}>
              {Array.from({ length: 16 }, (_, i) => (
                <i key={i} style={{ ["--a" as string]: `${i * 22.5 + 11}deg` }} />
              ))}
            </span>
          )}

          {/* Confetti falling through the whole stage. */}
          {Array.from({ length: 28 }, (_, i) => (
            <span
              key={`c${i}`}
              aria-hidden
              className="gift-confetti pointer-events-none absolute top-0"
              style={{
                left: `${(i * 37) % 100}%`,
                background: CONFETTI[i % CONFETTI.length],
                animationDelay: `${(i % 7) * 120}ms`,
                animationDuration: `${2200 + ((i * 53) % 900)}ms`,
                ["--drift" as string]: `${((i * 29) % 60) - 30}px`,
                ["--spin" as string]: `${((i * 71) % 540) + 180}deg`,
                width: i % 3 === 0 ? 6 : 8,
                height: i % 3 === 0 ? 12 : 6,
              }}
            />
          ))}

          <div className="gift-card-out relative w-64 rounded-[28px] p-2 shadow-lift" style={{ background: FRAME[card.rarity] }}>
            <div className="rounded-[22px] bg-paper px-4 pb-5 pt-4">
              <div className="flex items-center justify-center gap-1.5">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${RARITY_STYLE[card.rarity]}`}>{t(`gift.rarity.${card.rarity}`)}</span>
                {isNew && <span className="rounded-full bg-pine px-2.5 py-0.5 text-xs font-bold text-cream">NEW</span>}
              </div>
              <div className="relative mx-auto mt-3 grid h-44 w-44 place-items-center overflow-hidden rounded-2xl bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.img} alt="" className="h-40 w-40 object-contain" />
                {card.rarity === "special" && <span aria-hidden className="card-shine pointer-events-none absolute inset-0" />}
              </div>
              <p className="mt-3 font-jp text-2xl font-bold text-ink">
                <Furigana text={card.jp} />
              </p>
              <p className="text-sm text-muted">{card.en}</p>
            </div>
          </div>

          <p className="gift-title-in relative mt-5 font-jp text-lg font-bold text-cream">
            <Furigana text={AFTER[card.rarity]} />
          </p>

          <button ref={button} type="button" onClick={onClose} className="press-in relative mt-3 rounded-full bg-cream px-10 py-3 text-base font-bold text-pine shadow-lift">
            {t("gift.done")}
          </button>
          <Link href="/stamps#zukan" onClick={onClose} className="relative mt-3 text-sm font-semibold text-cream/80 underline-offset-4 hover:underline">
            {t("gift.toZukan")}
          </Link>
        </>
      )}
    </div>,
    document.body,
  );
}
