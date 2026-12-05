"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { LivingAvatar, type AvatarAct } from "@/components/LivingAvatar";
import { useT } from "@/contexts/locale";
import { createClient } from "@/lib/supabase/client";
import { readOwnedGifts } from "@/lib/gifts";
import {
  BEARDS,
  BOTTOM_COLORS,
  BOTTOMS,
  BROWS,
  DEFAULT_AVATAR,
  EXTRAS,
  EYE_COLORS,
  EYES,
  GLASSES,
  HATS,
  NECKS,
  HAIR_COLORS,
  HAIRS,
  HEIGHTS,
  MOUTHS,
  SKINS,
  TOP_COLORS,
  TOPS,
  type AvatarConfig,
} from "@/lib/avatar";

type Tab = "body" | "hair" | "face" | "beard" | "top" | "extras";
const TABS: Tab[] = ["body", "hair", "face", "beard", "top", "extras"];
type ColorKey = "skin" | "hairColor" | "eyeColor" | "topColor" | "bottomColor";

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const pickIdx = (n: number) => Math.floor(Math.random() * n);

/** The dice changes looks, never what someone has earned and put on. */
function randomAvatar(keep: Pick<AvatarConfig, "glasses" | "hat" | "neck">): AvatarConfig {
  return {
    ...keep,
    skin: pickIdx(SKINS.length),
    hair: pick(HAIRS),
    hairColor: pickIdx(HAIR_COLORS.length),
    eyes: pick(EYES),
    eyeColor: pickIdx(EYE_COLORS.length),
    brows: pick(BROWS),
    mouth: pick(MOUTHS),
    // Most people have no beard or freckles; keep the dice honest about that.
    beard: Math.random() < 0.65 ? "none" : pick(BEARDS),
    extra: Math.random() < 0.7 ? "none" : pick(EXTRAS),
    top: pick(TOPS),
    topColor: pickIdx(TOP_COLORS.length),
    bottom: pick(BOTTOMS),
    bottomColor: pickIdx(BOTTOM_COLORS.length),
    height: pick(HEIGHTS),
  };
}

export function AvatarEditor({ userId, initial, owned: ownedOnServer = [] }: { userId: string; initial: AvatarConfig | null; owned?: string[] }) {
  const t = useT();
  const router = useRouter();
  const [a, setA] = useState<AvatarConfig>(initial ?? DEFAULT_AVATAR);
  const [tab, setTab] = useState<Tab>("body");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [cue, setCue] = useState<{ act: AvatarAct; n: number }>({ act: "smile", n: 0 });

  // Gift items received: the server's count, plus anything unwrapped on this
  // device that the server-rendered page did not know about yet.
  const [owned, setOwned] = useState<Set<string>>(() => new Set(ownedOnServer));
  useEffect(() => {
    setOwned((prev) => new Set([...prev, ...readOwnedGifts()]));
  }, []);

  const react = (act: AvatarAct) => setCue((c) => ({ act, n: c.n + 1 }));
  const set = (patch: Partial<AvatarConfig>) => {
    setA((prev) => ({ ...prev, ...patch }));
    setState("idle");
    react("smile");
  };

  async function save(next: AvatarConfig | null) {
    setState("saving");
    const { error } = await createClient().from("profiles").update({ avatar: next }).eq("id", userId);
    if (error) {
      setState("error");
      return;
    }
    setState("saved");
    if (next) react("hop");
    else setA(DEFAULT_AVATAR);
    router.refresh();
  }

  /** A grid of tiles, each the avatar itself wearing that option. */
  function Options<K extends keyof AvatarConfig>({ k, values, crop = "face" }: { k: K; values: readonly AvatarConfig[K][]; crop?: "face" | "full" }) {
    return (
      <div className={`grid gap-2 ${crop === "full" ? "grid-cols-3 sm:grid-cols-5" : "grid-cols-4 sm:grid-cols-6"}`}>
        {values.map((v) => {
          const on = a[k] === v;
          return (
            <button
              key={String(v)}
              type="button"
              aria-pressed={on}
              aria-label={`${t(`avatar.${String(k)}`)} ${String(v)}`}
              onClick={() => set({ [k]: v } as Partial<AvatarConfig>)}
              className={`${crop === "full" ? "aspect-[3/4] p-1" : "aspect-square"} overflow-hidden rounded-2xl border-2 transition-colors ${on ? "border-pine bg-mint/60" : "border-line bg-paper hover:border-moss"}`}
            >
              <AvatarFigure avatar={{ ...a, [k]: v }} crop={crop} className="h-full w-full" />
            </button>
          );
        })}
      </div>
    );
  }

  /** Gift items: "none" plus each item, locked (a wrapped box) until received. */
  function Extras<K extends "glasses" | "hat" | "neck">({ k, values, crop = "face" }: { k: K; values: readonly AvatarConfig[K][]; crop?: "face" | "full" }) {
    return (
      <div className={`grid gap-2 ${crop === "full" ? "grid-cols-3 sm:grid-cols-5" : "grid-cols-4 sm:grid-cols-6"}`}>
        {values.map((v) => {
          const have = v === "none" || owned.has(v);
          const on = a[k] === v;
          return (
            <button
              key={v}
              type="button"
              disabled={!have}
              aria-pressed={on}
              aria-label={have ? `${t(`avatar.${k}`)} ${v}` : t("avatar.locked")}
              title={have ? undefined : t("avatar.locked")}
              onClick={() => set({ [k]: v } as Partial<AvatarConfig>)}
              className={`relative ${crop === "full" ? "aspect-[3/4] p-1" : "aspect-square"} overflow-hidden rounded-2xl border-2 transition-colors ${
                on ? "border-pine bg-mint/60" : have ? "border-line bg-paper hover:border-moss" : "border-dashed border-line bg-cream"
              }`}
            >
              {have ? (
                <AvatarFigure avatar={{ ...a, [k]: v }} crop={crop} className="h-full w-full" />
              ) : (
                <span className="grid h-full w-full place-items-center text-2xl opacity-60">🎁</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  function Swatches({ k, colors }: { k: ColorKey; colors: readonly string[] }) {
    return (
      <div className="flex flex-wrap gap-2">
        {colors.map((c, i) => {
          const on = a[k] === i;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              aria-label={`${t(`avatar.${k}`)} ${i + 1}`}
              onClick={() => set({ [k]: i } as Partial<AvatarConfig>)}
              className={`h-9 w-9 rounded-full border-2 transition-transform ${on ? "scale-110 border-pine ring-2 ring-pine/25 ring-offset-2 ring-offset-cream" : "border-ink/15 hover:scale-105"}`}
              style={{ backgroundColor: c }}
            />
          );
        })}
      </div>
    );
  }

  const Label = ({ k }: { k: string }) => <p className="mb-2 mt-5 text-sm font-semibold text-ink/70 first:mt-0">{t(k)}</p>;

  return (
    <div className="mx-auto max-w-xl pb-10">
      <div className="mb-2 flex items-center justify-between">
        <Link href="/profile" className="text-sm font-semibold text-moss-600 hover:text-pine">
          ← {t("profile.title")}
        </Link>
        <button
          type="button"
          onClick={() => {
            setA((prev) => randomAvatar({ glasses: prev.glasses, hat: prev.hat, neck: prev.neck }));
            setState("idle");
            react("surprise");
          }}
          className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-semibold text-ink/80 hover:border-moss"
        >
          🎲 {t("avatar.random")}
        </button>
      </div>

      <h1 className="font-serif text-2xl font-bold tracking-tight text-pine">{t("avatar.title")}</h1>

      {/* A floor for the figure to stand on, rather than a framed portrait. */}
      <div className="relative mx-auto mt-3 flex h-64 items-end justify-center">
        <span aria-hidden className="absolute bottom-1 h-16 w-56 rounded-[50%] bg-mint/70" />
        <LivingAvatar avatar={a} className="relative h-60 w-44" idle cue={cue} label={t("avatar.title")} />
      </div>

      <div role="tablist" className="sticky top-14 z-10 mt-4 flex gap-1 overflow-x-auto rounded-full bg-paper p-1 ring-1 ring-line lg:top-2">
        {TABS.map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex-1 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors ${tab === id ? "bg-pine text-white" : "text-ink/70 hover:text-pine"}`}
          >
            {t(`avatar.tab.${id}`)}
          </button>
        ))}
      </div>

      <div className="mt-5 min-h-[260px]">
        {tab === "body" && (
          <>
            <Label k="avatar.skin" />
            <Swatches k="skin" colors={SKINS} />
            <Label k="avatar.height" />
            <Options k="height" values={HEIGHTS} crop="full" />
          </>
        )}
        {tab === "hair" && (
          <>
            <Label k="avatar.hair" />
            <Options k="hair" values={HAIRS} />
            <Label k="avatar.hairColor" />
            <Swatches k="hairColor" colors={HAIR_COLORS} />
          </>
        )}
        {tab === "face" && (
          <>
            <Label k="avatar.eyes" />
            <Options k="eyes" values={EYES} />
            <Label k="avatar.eyeColor" />
            <Swatches k="eyeColor" colors={EYE_COLORS} />
            <Label k="avatar.brows" />
            <Options k="brows" values={BROWS} />
            <Label k="avatar.mouth" />
            <Options k="mouth" values={MOUTHS} />
            <Label k="avatar.extra" />
            <Options k="extra" values={EXTRAS} />
          </>
        )}
        {tab === "beard" && <Options k="beard" values={BEARDS} />}
        {tab === "extras" && (
          <>
            <p className="mb-4 rounded-2xl bg-mint/50 px-4 py-3 text-sm text-pine">{t("avatar.extrasHint")}</p>
            <Label k="avatar.glasses" />
            <Extras k="glasses" values={GLASSES} />
            <Label k="avatar.hat" />
            <Extras k="hat" values={HATS} />
            <Label k="avatar.neck" />
            <Extras k="neck" values={NECKS} crop="full" />
          </>
        )}
        {tab === "top" && (
          <>
            <Label k="avatar.top" />
            <Options k="top" values={TOPS} crop="full" />
            <Label k="avatar.topColor" />
            <Swatches k="topColor" colors={TOP_COLORS} />
            <Label k="avatar.bottom" />
            <Options k="bottom" values={BOTTOMS} crop="full" />
            <Label k="avatar.bottomColor" />
            <Swatches k="bottomColor" colors={BOTTOM_COLORS} />
          </>
        )}
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <button
          type="button"
          disabled={state === "saving"}
          onClick={() => save(a)}
          className="w-full rounded-full bg-pine px-6 py-3.5 font-semibold text-white shadow-sm transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          {state === "saved" ? `✓ ${t("avatar.saved")}` : t("avatar.save")}
        </button>
        {state === "error" && <p className="text-sm text-red-600">{t("avatar.error")}</p>}
        {initial && (
          <button type="button" onClick={() => save(null)} className="text-sm text-muted underline-offset-2 hover:underline">
            {t("avatar.remove")}
          </button>
        )}
      </div>
    </div>
  );
}
