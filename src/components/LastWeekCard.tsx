"use client";

import { useEffect, useState } from "react";
import { useT } from "@/contexts/locale";
import { WeekRecap, type WeekRecapData } from "@/components/WeekRecap";

/**
 * "Last week", on the first two days of a week: how many days the learner
 * wrote, how many diaries, how many characters and how many words they saved.
 * Every figure is worked out on the server from what the dashboard already
 * reads (plus one count of saved words). Closing it hides it for the rest of
 * that week on this device.
 */
const KEY = "nihongo-diary-last-week-closed";
/** The week whose recap (WeekRecap) has already opened by itself. */
const RECAP_KEY = "nihongo-diary-week-recap-seen";

export function LastWeekCard({
  weekKey,
  days,
  diaries,
  chars,
  words,
  week,
  longest,
}: {
  /** The week this card is about (its Monday), so closing lasts that long. */
  weekKey: string;
  days: number;
  diaries: number;
  chars: number;
  words: number;
  week: boolean[];
  longest: number;
}) {
  const t = useT();
  // Hidden until mounted: whether it was closed lives in this browser.
  const [visible, setVisible] = useState(false);
  const [recap, setRecap] = useState(false);
  useEffect(() => {
    try {
      setVisible(window.localStorage.getItem(KEY) !== weekKey);
    } catch {
      setVisible(true);
    }
  }, [weekKey]);

  // Obie's look back opens by itself once a week — unless something else is
  // already on screen (an intro, the tour), in which case the button waits.
  useEffect(() => {
    let seen = true;
    try {
      seen = window.localStorage.getItem(RECAP_KEY) === weekKey;
    } catch {
      /* private mode: don't pop up every visit */
    }
    if (seen) return;
    const id = window.setTimeout(() => {
      if (document.querySelector('[role="dialog"]')) return;
      try {
        window.localStorage.setItem(RECAP_KEY, weekKey);
      } catch {
        /* ignore */
      }
      setRecap(true);
    }, 1200);
    return () => window.clearTimeout(id);
  }, [weekKey]);

  const data: WeekRecapData = { week, days, diaries, chars, words, longest };
  if (!visible) return recap ? <WeekRecap data={data} onClose={() => setRecap(false)} /> : null;

  function close() {
    setVisible(false);
    try {
      window.localStorage.setItem(KEY, weekKey);
    } catch {
      // Private mode: it comes back on the next visit this week.
    }
  }

  const figures = [
    { label: t("dashboard.lastWeek.days"), value: `${days}/7` },
    { label: t("dashboard.lastWeek.diaries"), value: String(diaries) },
    { label: t("dashboard.lastWeek.chars"), value: chars.toLocaleString("en-US") },
    { label: t("dashboard.lastWeek.words"), value: String(words) },
  ];

  return (
    <section aria-label={t("dashboard.lastWeek.title")} className="quiz-card-in rounded-[var(--radius-card)] border border-line bg-paper p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-lg font-bold text-pine">{t("dashboard.lastWeek.title")}</h2>
          <p className="text-sm text-ink/75">{t("dashboard.lastWeek.lead", { n: days })}</p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={t("dashboard.lastWeek.close")}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink/50 hover:bg-mint/50 hover:text-pine"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <dl className="mt-4 grid grid-cols-4 divide-x divide-line">
        {figures.map((f, i) => (
          <div key={f.label} className="px-1 text-center">
            <dt className="text-[11px] leading-tight text-muted">{f.label}</dt>
            <dd className="stat-rise font-serif text-xl font-bold text-pine" style={{ animationDelay: `${150 + i * 90}ms` }}>
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() => setRecap(true)}
        className="press-in mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-line bg-cream px-4 py-2.5 text-sm font-bold text-pine hover:border-moss"
      >
        🐾 {t("weekRecap.open")}
      </button>
      {recap && <WeekRecap data={data} onClose={() => setRecap(false)} />}
    </section>
  );
}
