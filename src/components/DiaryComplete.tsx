"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Furigana } from "@/components/Furigana";
import { useT } from "@/contexts/locale";
import { createClient } from "@/lib/supabase/client";
import type { Rarity } from "@/lib/obie-cards";
import { addOwnedGift, giftAt, giftIndexOf, giftNameKey, giftsPerDay, isAfterGiftStart, type GiftItem } from "@/lib/gifts";
import { AvatarFigure } from "@/components/AvatarFigure";
import { DEFAULT_AVATAR } from "@/lib/avatar";
import { ObieFront } from "@/components/ObieFront";
import { isGiftOpened, markGiftOpened } from "@/lib/obie-gift-opened";
import { playTick } from "@/lib/sfx";
import { LivingObie, type Act } from "@/components/LivingObie";
import { ObieGiftBox } from "@/components/ObieGiftBox";
import { LivingAvatar, type AvatarAct } from "@/components/LivingAvatar";
import { parseAvatar, type AvatarConfig } from "@/lib/avatar";
import { GiftReveal } from "@/components/GiftReveal";
import { RollNumber } from "@/components/RollNumber";
import { StreakMoment } from "@/components/StreakMoment";

/**
 * The "you did it" card that closes a saved diary — Obie, the day's numbers
 * counting up, and a gift to unwrap (2026-12-05).
 *
 * ── Where ──────────────────────────────────────────────────────────────────
 * At the END of the correction on /write (under the result, where the reading
 * finishes), and on /diary/[id] after "just save". Never as a screen over the
 * correction: the correction is what the learner came for, and covering it to
 * celebrate would put the party before the point. The numbers start counting
 * when the card scrolls into view, so the moment happens when they arrive at
 * it, not while they are still reading above.
 *
 * ── The numbers ────────────────────────────────────────────────────────────
 * Characters in this diary, the streak (handed in — never recomputed here,
 * see lib/streak.ts), and diaries kept in total. One read of the learner's
 * own diaries (id + text) gives the total, the "longest yet" check and whether
 * the card in the gift is new to them. Read only; nothing here writes to the
 * database.
 *
 * ── The gift ───────────────────────────────────────────────────────────────
 * Since 2026-12-05 the gift is something for Obie to wear (lib/gifts.ts): the
 * next item in a fixed order, worked out from how many diaries the learner
 * has kept since the switch — the same on every device, never a repeat until
 * all are collected, then a treat. Whether it has been unwrapped is
 * remembered per browser (lib/obie-gift-opened.ts); an unwrapped gift just
 * shows Obie wearing it here.
 */

/** How Obie takes each kind of gift. */
const REACT: Record<Rarity, Act> = { common: "pet", rare: "cheer", special: "surprise" };

/** Obie's lines (learning content: Japanese with readings). */
const CHEER = ["今日(きょう)もよく書(か)けたね！", "日記(にっき)、読(よ)んだよ！", "またひとつ、足(あし)あとがふえたね"];

const RARITY_STYLE: Record<Rarity, string> = {
  common: "bg-mint text-pine",
  rare: "bg-apricot/20 text-[#9a5428]",
  special: "bg-pine text-cream",
};

function countChars(s: string): number {
  return [...s].filter((c) => !/\s/u.test(c)).length;
}

function pick<T>(list: T[], seed: string): T {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

/** Counts from 0 to `to` once `go` turns true. */
function useCountUp(to: number, go: boolean, ms = 700): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, go, ms]);
  return n;
}

export function DiaryComplete({ diaryId, text, streak }: { diaryId: string; text: string; streak?: number }) {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  /** giftIndex: which gift this diary brought (lib/gifts.ts), -1 if none or unknown.
   *  doneToday: none, because an earlier diary today already brought one. */
  /** grew: this diary is the first on its day and the latest day, so it is
   *  what moved the streak up by one (shown as a turn of the counter). Only a
   *  display hint — the streak itself comes in from lib/streak.ts. */
  const [history, setHistory] = useState<{ total: number; best: boolean; giftIndex: number; doneToday?: boolean; uid?: string; grew?: boolean } | null>(null);
  const [opened, setOpened] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [cue, setCue] = useState<{ act: Act; n: number }>({ act: "rest", n: 0 });
  // The learner's own avatar, celebrating beside Obie (if they have made one).
  const [me, setMe] = useState<AvatarConfig | null>(null);
  const [meCue, setMeCue] = useState<{ act: AvatarAct; n: number }>({ act: "rest", n: 0 });
  const chars = countChars(text);

  // The gift opens full screen by itself shortly after the save lands — the
  // moment should not depend on the learner scrolling down to find it. Once
  // per diary per browser: an opened gift just shows what it was here.
  // Waits for the read below, which is what says which gift this is.
  const gift: GiftItem | "treat" | null = history && history.giftIndex >= 0 && history.uid ? giftAt(history.giftIndex, history.uid) : null;
  useEffect(() => {
    setOpened(isGiftOpened(diaryId));
  }, [diaryId]);
  const giftReady = gift !== null;
  useEffect(() => {
    if (!giftReady || isGiftOpened(diaryId)) return;
    const id = window.setTimeout(() => setRevealing(true), 1600);
    return () => window.clearTimeout(id);
  }, [diaryId, giftReady]);

  // Start the moment when the card is actually on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // One read of the learner's own diaries: total, longest-yet, and how many
  // came since the gift switch (which says which gift this one is).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      // If this read fails (offline, signed out), the card still counts up
      // what it knows; the total shows a dash and nothing is called new.
      const fallback = { total: 0, best: false, giftIndex: -1 };
      if (!user) {
        if (!cancelled) setHistory(fallback);
        return;
      }
      // The avatar is its own small read, so it can never get in the way of the counts.
      supabase
        .from("profiles")
        .select("avatar")
        .eq("id", user.id)
        .maybeSingle()
        .then(({ data: row }) => {
          if (!cancelled) setMe(parseAvatar(row?.avatar));
        });
      const [{ data }, { data: planRow }] = await Promise.all([
        supabase.from("diary_entries").select("id, original_text, created_at, diary_date").eq("user_id", user.id),
        // The plan, read only, for how many gifts a day (lib/gifts.ts giftsPerDay).
        supabase.from("profiles").select("plan").eq("id", user.id).maybeSingle(),
      ]);
      if (cancelled) return;
      if (!data) {
        setHistory(fallback);
        return;
      }
      const others = data.filter((r) => r.id !== diaryId);
      const longestBefore = others.reduce((m, r) => Math.max(m, countChars((r.original_text as string) ?? "")), 0);
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const giftIndex = giftIndexOf(data as { id: string; created_at: string | null }[], diaryId, tz, giftsPerDay(planRow?.plan as string | null | undefined));
      const self = data.find((r) => r.id === diaryId);
      const selfAt = (self?.created_at as string | undefined) ?? new Date().toISOString();
      const selfDate = (self?.diary_date as string | undefined) ?? "";
      const grew = !!selfDate && others.every((r) => ((r.diary_date as string | null) ?? "") < selfDate);
      setHistory({
        total: others.length + 1,
        // Only a real record: a handful of diaries before, and longer than all of them.
        best: others.length >= 3 && chars > longestBefore,
        giftIndex,
        uid: user.id,
        doneToday: giftIndex < 0 && isAfterGiftStart(selfAt),
        grew,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [diaryId, chars]);

  const go = seen && history !== null;
  const nChars = useCountUp(chars, go);
  // Streak and total turn over from yesterday's number to today's, after the
  // characters have counted up — the "12 → 13" moment.
  const streakNow = streak ?? 0;
  const streakFrom = history?.grew && streakNow > 0 ? streakNow - 1 : streakNow;
  const totalNow = history?.total ?? 0;
  const [flame, setFlame] = useState(false);

  // The streak's moment comes after the gift: once the numbers have landed
  // and any gift has been opened and put away. Then, if this diary moved the
  // streak up, it gets its own full-screen beat (StreakMoment), once per
  // diary; the card's counter turns over when that closes.
  const giftPending = gift !== null && !opened;
  const settled = go && !giftPending && !revealing;
  const [moment, setMoment] = useState<"wait" | "show" | "done">("wait");
  useEffect(() => {
    if (!settled || moment !== "wait") return;
    const key = `nd_streak_moment_${diaryId}`;
    let seenBefore = false;
    try {
      seenBefore = window.sessionStorage.getItem(key) === "1";
      window.sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    const id = window.setTimeout(() => setMoment(history?.grew && streakNow > 0 && !seenBefore ? "show" : "done"), 500);
    return () => window.clearTimeout(id);
  }, [settled, moment, diaryId, history?.grew, streakNow]);

  // A tick as the numbers land.
  const ticked = useRef(false);
  useEffect(() => {
    if (go && nChars === chars && !ticked.current) {
      ticked.current = true;
      playTick();
    }
  }, [go, nChars, chars]);

  // You hop when the numbers land, and wave when the gift is opened.
  useEffect(() => {
    if (go && me) setMeCue((c) => ({ act: "hop", n: c.n + 1 }));
  }, [go, me]);

  function openGift() {
    if (!opened) setRevealing(true);
  }

  const line = history?.best
    ? "自己(じこ)ベストだ！"
    : streak && streak >= 3
      ? `${streak}日(にち)連続(れんぞく)だよ！`
      : pick(CHEER, diaryId);

  return (
    <section ref={ref} aria-label={t("complete.title")} className="rounded-[var(--radius-card)] border border-line bg-paper p-5 shadow-card">
      {/* Obie and what he says */}
      <div className="flex items-center gap-3">
        <div className="flex shrink-0 items-end">
          {me && <LivingAvatar avatar={me} className="-mr-4 h-[6.2rem] w-[4.4rem] shrink-0" cue={meCue} idle label={t("avatar.title")} />}
          <LivingObie
            className={`h-24 w-24 shrink-0 ${!opened && go ? "gift-ready" : ""}`}
            cheerOnView
            cue={cue}
            label={t("obie.pet")}
          >
            {!opened && <ObieGiftBox />}
          </LivingObie>
        </div>
        <div className="min-w-0">
          <p className="font-jp text-lg font-bold leading-snug text-pine">
            <Furigana text={line} />
          </p>
          <p className="text-xs text-muted">{t("complete.title")}</p>
        </div>
      </div>

      {/* The day's numbers */}
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="relative rounded-xl bg-cream px-2 py-3">
          <dt className="text-[11px] font-semibold text-muted">{t("complete.chars")}</dt>
          <dd className="font-serif text-2xl font-bold tabular-nums text-pine">{nChars}</dd>
          {history?.best && go && (
            <span className="best-stamp absolute -right-1.5 -top-2.5 rotate-12 rounded-full border-2 border-apricot bg-paper px-1.5 py-0.5 font-jp text-[10px] font-bold text-apricot">
              {t("complete.best")}
            </span>
          )}
        </div>
        <div className="rounded-xl bg-cream px-2 py-3">
          <dt className="text-[11px] font-semibold text-muted">{t("complete.streak")}</dt>
          <dd className="font-serif text-2xl font-bold tabular-nums text-pine">
            <RollNumber from={streakFrom} to={streakNow} go={moment === "done"} delay={250} onRoll={() => setFlame(true)} />
            <span aria-hidden className={`ml-0.5 inline-block text-base ${flame ? "flame-pop" : ""}`}>🔥</span>
          </dd>
        </div>
        <div className="rounded-xl bg-cream px-2 py-3">
          <dt className="text-[11px] font-semibold text-muted">{t("complete.total")}</dt>
          <dd className="font-serif text-2xl font-bold tabular-nums text-pine">{history && history.total === 0 ? "–" : <RollNumber from={Math.max(0, totalNow - 1)} to={totalNow} go={settled} delay={400} />}</dd>
        </div>
      </dl>

      {/* The gift */}
      {history?.doneToday && (
        <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-center text-sm text-muted">🎁 {t("gift.tomorrow")}</p>
      )}
      {gift && (
        <div className="mt-4 rounded-2xl border border-dashed border-apricot/50 bg-tint-sand/60 p-4">
          {!opened ? (
            <button type="button" onClick={openGift} className="press-in flex w-full items-center justify-between gap-3 text-left">
              <span className="min-w-0">
                <span className="block whitespace-nowrap font-jp text-base font-bold text-ink">
                  <Furigana text="プレゼント、あるよ" />
                </span>
                <span className="block text-xs text-muted">{t("gift.hint")}</span>
              </span>
              <span className="shrink-0 rounded-full bg-pine px-3.5 py-2 text-sm font-bold text-cream">{t("gift.open")}</span>
            </button>
          ) : gift === "treat" ? (
            <div className="flex items-center gap-3">
              <span aria-hidden className="card-reveal text-5xl">🦴</span>
              <div className="min-w-0">
                <p className="font-jp text-lg font-bold text-ink">
                  <Furigana text="おやつ、ありがとう！" />
                </p>
                <p className="text-xs text-muted">{t("gift.treatHint")}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {gift.slot === "avatar" ? (
                <span className="card-reveal shrink-0 rounded-xl border border-line bg-paper p-1">
                  <AvatarFigure avatar={{ ...(me ?? DEFAULT_AVATAR), ...(gift.part && gift.value ? { [gift.part]: gift.value } : {}) } as AvatarConfig} className="h-20 w-14" />
                </span>
              ) : (
                <span
                  className="card-reveal shrink-0 rounded-xl border border-line bg-paper p-1"
                  data-outfit-preview={gift.slot === "outfit" ? gift.id : undefined}
                  data-face-preview={gift.slot === "face" ? gift.id : undefined}
                >
                  <ObieFront className="h-20 w-20" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${RARITY_STYLE[gift.rarity]}`}>{t(`gift.rarity.${gift.rarity}`)}</span>
                <p className="mt-1 font-jp text-lg font-bold leading-snug text-ink">
                  {t(giftNameKey(gift))}
                </p>
                <Link href={gift.slot === "avatar" ? "/avatar" : "/stamps#wardrobe"} className="mt-1 inline-block text-sm font-semibold text-moss-600 hover:text-pine">
                  {gift.slot === "avatar" ? t("gift.toAvatar") : t("gift.toWardrobe")} →
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
      {moment === "show" && <StreakMoment from={streakFrom} to={streakNow} onDone={() => setMoment("done")} />}
      {revealing && gift && (
        <GiftReveal
          gift={gift}
          onOpened={() => {
            setOpened(true);
            markGiftOpened(diaryId);
            if (gift !== "treat") {
              addOwnedGift(gift.id);
              // Keep it on the server too (lib/gift-store.ts). Best effort.
              fetch("/api/gifts/sync", { method: "POST" }).catch(() => {});
            }
          }}
          onClose={() => {
            setRevealing(false);
            setOpened(true);
            markGiftOpened(diaryId);
            setCue((c) => ({ act: gift === "treat" ? "cheer" : REACT[gift.rarity], n: c.n + 1 }));
            setMeCue((c) => ({ act: "wave", n: c.n + 1 }));
          }}
        />
      )}
    </section>
  );
}
