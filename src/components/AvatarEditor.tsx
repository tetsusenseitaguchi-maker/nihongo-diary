"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { useT } from "@/contexts/locale";
import { createClient } from "@/lib/supabase/client";
import {
  BEARDS,
  BOTTOM_COLORS,
  BOTTOMS,
  EXTRAS,
  EYE_COLORS,
  HEIGHTS,
  BROWS,
  DEFAULT_AVATAR,
  EYES,
  HAIR_COLORS,
  HAIRS,
  MOUTHS,
  SKINS,
  TOP_COLORS,
  TOPS,
  type AvatarConfig,
} from "@/lib/avatar";

type Tab = "skin" | "hair" | "face" | "beard" | "top";
const TABS: Tab[] = ["skin", "hair", "face", "beard", "top"];

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

function randomAvatar(): AvatarConfig {
  return {
    skin: Math.floor(Math.random() * SKINS.length),
    hair: pick(HAIRS),
    hairColor: Math.floor(Math.random() * HAIR_COLORS.length),
    eyes: pick(EYES),
    brows: pick(BROWS),
    mouth: pick(MOUTHS),
    // Most people have no beard; keep the dice honest about that.
    beard: Math.random() < 0.6 ? "none" : pick(BEARDS),
    top: pick(TOPS),
    topColor: Math.floor(Math.random() * TOP_COLORS.length),
    eyeColor: Math.floor(Math.random() * EYE_COLORS.length),
    extra: Math.random() < 0.7 ? "none" : pick(EXTRAS),
    bottom: pick(BOTTOMS),
    bottomColor: Math.floor(Math.random() * BOTTOM_COLORS.length),
    height: pick(HEIGHTS),
  };
}

export function AvatarEditor({ userId, initial }: { userId: string; initial: AvatarConfig | null }) {
  const t = useT();
  const router = useRouter();
  const [a, setA] = useState<AvatarConfig>(initial ?? DEFAULT_AVATAR);
  const [tab, setTab] = useState<Tab>("skin");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const set = (patch: Partial<AvatarConfig>) => {
    setA((prev) => ({ ...prev, ...patch }));
    setState("idle");
  };

  async function save(next: AvatarConfig | null) {
    setState("saving");
    const supabase = createClient();
    const { error } = await supabase.from("profiles").update({ avatar: next }).eq("id", userId);
    if (error) {
      setState("error");
      return;
    }
    setState("saved");
    if (!next) setA(DEFAULT_AVATAR);
    router.refresh();
  }

  /** A row of tiles, each a small avatar wearing that option. */
  function Options<K extends keyof AvatarConfig>({ k, values, crop = "face" }: { k: K; values: readonly AvatarConfig[K][]; crop?: "face" | "full" }) {
    return (
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {values.map((v) => {
          const on = a[k] === v;
          return (
            <button
              key={String(v)}
              type="button"
              aria-pressed={on}
              aria-label={`${t(`avatar.${String(k)}`)} ${String(v)}`}
              onClick={() => set({ [k]: v } as Partial<AvatarConfig>)}
              className={`aspect-square overflow-hidden rounded-2xl border-2 bg-paper transition-colors ${on ? "border-pine bg-mint/60" : "border-line hover:border-moss"}`}
            >
              <AvatarFigure avatar={{ ...a, [k]: v }} crop={crop} className="h-full w-full" />
            </button>
          );
        })}
      </div>
    );
  }

  function Swatches({ k, colors }: { k: "skin" | "hairColor" | "topColor"; colors: readonly string[] }) {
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
      <div className="mb-4 flex items-center justify-between">
        <Link href="/profile" className="text-sm font-semibold text-moss-600 hover:text-pine">
          ← {t("profile.title")}
        </Link>
        <button
          type="button"
          onClick={() => {
            setA(randomAvatar());
            setState("idle");
          }}
          className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-semibold text-ink/80 hover:border-moss"
        >
          🎲 {t("avatar.random")}
        </button>
      </div>

      <h1 className="font-serif text-2xl font-bold tracking-tight text-pine">{t("avatar.title")}</h1>

      <div className="relative mx-auto mt-4 h-52 w-52 overflow-hidden rounded-full bg-mint">
        <AvatarFigure avatar={a} className="absolute inset-x-0 bottom-0 h-[112%] w-full translate-y-[6%]" />
      </div>

      <div role="tablist" className="mt-6 flex gap-1 overflow-x-auto rounded-full bg-paper p-1 ring-1 ring-line">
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

      <div className="mt-5 min-h-[220px]">
        {tab === "skin" && <Swatches k="skin" colors={SKINS} />}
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
            <Label k="avatar.brows" />
            <Options k="brows" values={BROWS} />
            <Label k="avatar.mouth" />
            <Options k="mouth" values={MOUTHS} />
          </>
        )}
        {tab === "beard" && <Options k="beard" values={BEARDS} />}
        {tab === "top" && (
          <>
            <Options k="top" values={TOPS} crop="full" />
            <Label k="avatar.topColor" />
            <Swatches k="topColor" colors={TOP_COLORS} />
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
