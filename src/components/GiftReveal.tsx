"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Furigana } from "@/components/Furigana";
import { LivingObie, type Act } from "@/components/LivingObie";
import { ObieGiftBox } from "@/components/ObieGiftBox";
import { useT } from "@/contexts/locale";
import { giftNameKey, type GiftItem } from "@/lib/gifts";
import type { Rarity } from "@/lib/obie-cards";
import { playGiftOpen } from "@/lib/sfx";
import { saveFace, saveOutfit, type FaceId, type OutfitId } from "@/lib/wardrobe";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_AVATAR, GLASSES, HATS, NECKS, parseAvatar, type AvatarConfig } from "@/lib/avatar";
import { LivingAvatar } from "@/components/LivingAvatar";
import { haptic } from "@/lib/haptics";

/**
 * Obie's gift, full screen — the Duolingo-style moment.
 *
 * Three beats on one dark stage, so nothing on the page competes:
 *   1. present — Obie holds the box out toward you and bobs it ("どうぞ").
 *   2. opening — the box shakes harder and harder and the lid flies off.
 *   3. reveal  — confetti, and Obie is wearing what was inside (since
 *      2026-12-05 the gift is something for him to wear — lib/gifts.ts). He
 *      reacts to it; "Wear it" puts it on him everywhere (the wardrobe's own
 *      save), "Later" just closes. After the last item the gift is a treat.
 *
 * Portalled to <body> so no transformed ancestor can trap the fixed layer,
 * scroll locked underneath, Escape closes, focus starts on the button.
 * Under reduced motion the beats still happen, without the movement.
 */

const RARITY_STYLE: Record<Rarity, string> = {
  common: "bg-mint text-pine",
  rare: "bg-apricot text-white",
  special: "bg-[#E3B341] text-[#4E2112]",
};
const REACT: Record<Rarity, Act> = { common: "pet", rare: "cheer", special: "surprise" };
const LINE: Record<Rarity, string> = {
  common: "にあう？",
  rare: "わあ、すてき！",
  special: "とくべつなプレゼントだ！",
};
const CONFETTI = ["#E0915C", "#F5D46B", "#BFE3CC", "#FAFAFA", "#5E9E7A", "#F2B48A"];

type Stage = "present" | "opening" | "reveal";

export function GiftReveal({
  gift,
  onOpened,
  onClose,
}: {
  gift: GiftItem | "treat";
  /** Called once, when the gift is out (to remember it was opened). */
  onOpened: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const [stage, setStage] = useState<Stage>("present");
  const [cue, setCue] = useState<{ act: Act; n: number }>({ act: "rest", n: 0 });
  const button = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const treat = gift === "treat";

  useEffect(() => setMounted(true), []);

  // The learner's own avatar, so the gift can go on them too ("自分にも付ける").
  // Only offered when they have made one and the item has a place on a person.
  const [me, setMe] = useState<{ id: string; avatar: AvatarConfig } | null>(null);
  const [woreMe, setWoreMe] = useState<"idle" | "saving" | "done">("idle");
  useEffect(() => {
    if (treat) return;
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("profiles").select("avatar").eq("id", user.id).maybeSingle();
      const avatar = parseAvatar(data?.avatar);
      if (!cancelled && avatar) setMe({ id: user.id, avatar });
    })();
    return () => {
      cancelled = true;
    };
  }, [treat]);

  /** Which part of the avatar this gift goes on, or null if it has none. */
  const slotOnMe = (): Partial<AvatarConfig> | null => {
    if (gift === "treat") return null;
    if (gift.slot === "avatar" && gift.part && gift.value) return { [gift.part]: gift.value } as Partial<AvatarConfig>;
    const id = gift.id;
    if ((GLASSES as readonly string[]).includes(id)) return { glasses: id as AvatarConfig["glasses"] };
    if ((HATS as readonly string[]).includes(id)) return { hat: id as AvatarConfig["hat"] };
    if ((NECKS as readonly string[]).includes(id)) return { neck: id as AvatarConfig["neck"] };
    return null;
  };

  async function wearOnMe() {
    const patch = slotOnMe();
    if (!me || !patch || woreMe !== "idle") return;
    setWoreMe("saving");
    const { error } = await createClient()
      .from("profiles")
      .update({ avatar: { ...me.avatar, ...patch } })
      .eq("id", me.id);
    setWoreMe(error ? "idle" : "done");
  }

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
    haptic("pop");
    window.setTimeout(() => {
      setStage("reveal");
      onOpened();
      playGiftOpen(gift === "treat" ? "common" : gift.rarity);
      window.setTimeout(() => setCue((c) => ({ act: gift === "treat" ? "cheer" : REACT[gift.rarity], n: c.n + 1 })), 350);
    }, 820);
  }

  async function wear() {
    if (gift !== "treat" && gift.slot === "avatar") {
      // Something for the learner: put it on them (their avatar), or, with no
      // avatar yet, take them to make one.
      if (me) {
        await wearOnMe();
        onClose();
      } else {
        window.location.assign("/avatar");
      }
      return;
    }
    if (gift !== "treat") {
      if (gift.slot === "face") saveFace(gift.id as FaceId);
      else saveOutfit(gift.id as OutfitId);
    }
    onClose();
  }

  if (!mounted) return null;

  const name = gift === "treat" ? "" : t(giftNameKey(gift));
  const forMe = gift !== "treat" && gift.slot === "avatar";
  const meWearing = forMe ? ({ ...(me?.avatar ?? DEFAULT_AVATAR), ...(slotOnMe() ?? {}) } as AvatarConfig) : null;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t("gift.title")} className="gift-stage fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-pine px-6 text-center">
      {/* A soft pool of light behind everything, turning slowly; brighter once open. */}
      <div aria-hidden className={`gift-rays pointer-events-none absolute left-1/2 top-[44%] h-[150vmax] w-[150vmax] ${stage === "reveal" ? "gift-rays-on" : ""}`} />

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

          <div className="gift-card-out relative flex flex-col items-center">
            {!treat && (
              <div className="flex items-center gap-1.5">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${RARITY_STYLE[gift.rarity]}`}>{t(`gift.rarity.${gift.rarity}`)}</span>
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-bold text-pine">NEW</span>
              </div>
            )}
            {meWearing ? (
              // Something for you: your avatar, already wearing it.
              <span className="mt-3 block">
                <LivingAvatar avatar={meWearing} className="h-60 w-44" interactive={false} act="hop" />
              </span>
            ) : (
              // Obie, already wearing it (the same preview attributes as the wardrobe tiles).
              <span
                className="mt-3 block"
                data-outfit-preview={!treat && gift.slot === "outfit" ? gift.id : undefined}
                data-face-preview={!treat && gift.slot === "face" ? gift.id : undefined}
              >
                <LivingObie className="h-60 w-60" interactive={false} cue={cue} />
              </span>
            )}
            {treat && (
              <span aria-hidden className="-mt-6 text-5xl">
                🦴
              </span>
            )}
            <p className="mt-2 font-jp text-3xl font-bold text-cream">{treat ? <Furigana text="おやつ！" /> : name}</p>
            <p className="gift-title-in mt-1 font-jp text-base text-cream/85">
              <Furigana text={gift === "treat" ? "ありがとう！おいしい！" : LINE[gift.rarity]} />
            </p>
          </div>

          <button ref={button} type="button" onClick={wear} className="press-in relative mt-6 rounded-full bg-cream px-10 py-3 text-base font-bold text-pine shadow-lift">
            {treat ? t("gift.done") : forMe ? (me ? t("gift.tryOn") : t("avatar.makeYours")) : t("gift.wear")}
          </button>
          {!treat && !forMe && me && slotOnMe() && (
            <button
              type="button"
              onClick={wearOnMe}
              disabled={woreMe !== "idle"}
              className="press-in relative mt-3 rounded-full border-2 border-cream/70 px-8 py-2.5 text-sm font-bold text-cream disabled:opacity-90"
            >
              {woreMe === "done" ? `✓ ${t("gift.woreMe")}` : t("gift.wearMe")}
            </button>
          )}
          {!treat && (
            <button type="button" onClick={onClose} className="relative mt-3 text-sm font-semibold text-cream/80 underline-offset-4 hover:underline">
              {t("gift.later")}
            </button>
          )}
        </>
      )}
    </div>,
    document.body,
  );
}
