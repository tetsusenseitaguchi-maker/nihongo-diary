"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useT } from "@/contexts/locale";
import { Furigana } from "@/components/Furigana";
import { LivingObie, type Act } from "@/components/LivingObie";
import { haptic } from "@/lib/haptics";
import { playPop, playTick } from "@/lib/sfx";

/**
 * Obie's look back at last week — three short pages, tapped through like a
 * story: the seven days lighting up one by one, the numbers, and a word from
 * Obie for the week ahead. Opened from the "Last week" card (LastWeekCard),
 * and once by itself the first time the dashboard is opened that week.
 *
 * Every figure comes in from the server (dashboard/page.tsx, the same ones
 * the card shows). Obie's lines are learning content: Japanese with readings.
 */
export type WeekRecapData = {
  /** Monday → Sunday: whether a diary was written that day. */
  week: boolean[];
  days: number;
  diaries: number;
  chars: number;
  words: number;
  /** Characters in last week's longest diary. */
  longest: number;
};

const DAY_JP = ["月", "火", "水", "木", "金", "土", "日"];
const PAGES = 3;

function lineFor(days: number): string {
  if (days >= 7) return "毎日(まいにち)書(か)けたね！ほんとうにすごい！";
  if (days >= 5) return "いいペースだね。その調子(ちょうし)！";
  if (days >= 3) return "コツコツ続(つづ)いてるね";
  return "今週(こんしゅう)も、いっしょに書(か)こうね";
}

function useCount(to: number, go: boolean, ms = 900): number {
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

export function WeekRecap({ data, onClose }: { data: WeekRecapData; onClose: () => void }) {
  const t = useT();
  const [page, setPage] = useState(0);
  const [cue, setCue] = useState<{ act: Act; n: number }>({ act: "rest", n: 0 });
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setPage((p) => Math.min(PAGES - 1, p + 1));
      if (e.key === "ArrowLeft") setPage((p) => Math.max(0, p - 1));
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // Obie reacts on each page; a tick per lit day on the first.
  useEffect(() => {
    const act: Act = page === 0 ? "perk" : page === 1 ? "wag" : "cheer";
    const id = window.setTimeout(() => setCue((c) => ({ act, n: c.n + 1 })), page === 0 ? 7 * 160 + 200 : 300);
    return () => window.clearTimeout(id);
  }, [page]);
  useEffect(() => {
    if (page !== 0) return;
    const ids = data.week.map((on, i) => (on ? window.setTimeout(() => playTick(), 300 + i * 160) : 0));
    return () => ids.forEach((id) => id && window.clearTimeout(id));
  }, [page, data.week]);

  const nChars = useCount(data.chars, page === 1);
  const nDiaries = useCount(data.diaries, page === 1, 600);
  const nWords = useCount(data.words, page === 2, 600);

  function next() {
    haptic("tap");
    if (page < PAGES - 1) {
      playPop();
      setPage(page + 1);
    } else onClose();
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("weekRecap.title")}
      className="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="quiz-card-in relative w-full max-w-sm overflow-hidden rounded-[var(--radius-card)] bg-paper shadow-xl">
        {/* Story bars */}
        <div className="flex gap-1.5 px-5 pt-4" aria-hidden>
          {Array.from({ length: PAGES }, (_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <span className={`block h-full rounded-full bg-pine ${i < page ? "w-full" : i === page ? "recap-bar w-full" : "w-0"}`} />
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between px-5 pt-2">
          <p className="text-xs font-semibold text-muted">{t("weekRecap.title")}</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("weekRecap.close")}
            className="-mr-2 grid h-10 w-10 place-items-center rounded-full text-ink/60 hover:bg-mint/50 hover:text-pine"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Tap anywhere on the page to go on */}
        <div onClick={next} className="cursor-pointer px-6 pb-4">
          <div className="flex justify-center">
            <LivingObie className="h-28 w-28" cue={cue} interactive={false} label="Obie" />
          </div>

          {page === 0 && (
            <div key="p0" className="recap-page min-h-[9.5rem]">
              <p className="text-center font-jp text-xl font-bold leading-snug text-pine">
                <Furigana text={`先週(せんしゅう)は${data.days}日(にち)書(か)いたね`} />
              </p>
              <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label={t("weekRecap.days", { n: data.days })}>
                {data.week.map((on, i) => (
                  <li key={i} className="flex flex-col items-center gap-1">
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-full text-base ${on ? "recap-day bg-apricot text-paper" : "bg-cream text-ink/25"}`}
                      style={on ? { animationDelay: `${300 + i * 160}ms` } : undefined}
                    >
                      {on ? "🐾" : "・"}
                    </span>
                    <span className="font-jp text-[11px] text-muted">{DAY_JP[i]}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {page === 1 && (
            <div key="p1" className="recap-page min-h-[9.5rem]">
              <p className="text-center font-jp text-xl font-bold leading-snug text-pine">
                <Furigana text="こんなに書(か)いたよ" />
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-cream px-2 py-3">
                  <dt className="text-[11px] font-semibold text-muted">{t("weekRecap.chars")}</dt>
                  <dd className="font-serif text-3xl font-bold tabular-nums text-pine">{nChars.toLocaleString("en-US")}</dd>
                </div>
                <div className="rounded-xl bg-cream px-2 py-3">
                  <dt className="text-[11px] font-semibold text-muted">{t("weekRecap.diaries")}</dt>
                  <dd className="font-serif text-3xl font-bold tabular-nums text-pine">{nDiaries}</dd>
                </div>
              </dl>
              {data.longest > 0 && (
                <p className="mt-3 text-center text-sm text-ink/75">{t("weekRecap.longest", { n: data.longest })}</p>
              )}
            </div>
          )}

          {page === 2 && (
            <div key="p2" className="recap-page min-h-[9.5rem]">
              <p className="text-center font-jp text-xl font-bold leading-snug text-pine">
                <Furigana text={lineFor(data.days)} />
              </p>
              {data.words > 0 && (
                <p className="mt-4 rounded-xl bg-mint/50 px-3 py-2.5 text-center text-sm text-pine">
                  📚 {t("weekRecap.words", { n: nWords })}
                </p>
              )}
            </div>
          )}

          {page < PAGES - 1 ? (
            // The tap reaches the page around it, which goes on.
            <button type="button" className="mx-auto mt-4 block rounded-full px-3 py-1.5 text-xs font-semibold text-muted hover:text-pine">
              {t("weekRecap.next")} →
            </button>
          ) : (
            <span className="block h-4" />
          )}
        </div>

        {page === PAGES - 1 && (
          <div className="px-5 pb-5">
            <Link
              href="/write"
              onClick={onClose}
              className="press-in block rounded-full bg-pine px-4 py-3 text-center text-sm font-bold text-cream hover:bg-moss"
            >
              {t("weekRecap.write")}
            </Link>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
