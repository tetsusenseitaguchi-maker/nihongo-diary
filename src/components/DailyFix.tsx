"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/contexts/locale";
import { Furigana, NoRuby } from "@/components/Furigana";
import { buildFix, type FixQuestion } from "@/lib/daily-fix";
import { playPop } from "@/lib/sfx";
import type { MistakeItem } from "@/lib/types";

/**
 * 前回の直し — the dashboard's once-a-day review of the learner's own last
 * corrections (lib/daily-fix.ts picks them on the server).
 *
 * Done-for-today lives in localStorage under the learner's day (todayStr from
 * the dashboard, i.e. todayInTZ on the user_tz cookie), so it resets on their
 * midnight. It is a mark of its own: it does not touch the streak.
 */
const keyFor = (day: string) => `nd:daily-fix:${day}`;

function readDone(day: string): string | null {
  try {
    return localStorage.getItem(keyFor(day));
  } catch {
    return null;
  }
}

export function DailyFix({ items, todayStr }: { items: MistakeItem[]; todayStr: string }) {
  const t = useT();
  const [stage, setStage] = useState<"idle" | "open" | "done">("idle");
  const [doneScore, setDoneScore] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  // Built once on the client (it shuffles), after mount.
  const [qs, setQs] = useState<FixQuestion[]>([]);

  useEffect(() => {
    const d = readDone(todayStr);
    if (d) {
      setDoneScore(d);
      setStage("done");
    }
  }, [todayStr]);

  const total = items.length;
  const q = qs[i];
  const score = useMemo(() => results.filter(Boolean).length, [results]);
  if (total === 0) return null;

  function start() {
    setQs(items.map(buildFix));
    setI(0);
    setPicked(null);
    setResults([]);
    setStage("open");
  }
  function choose(k: number) {
    if (picked !== null || !q) return;
    setPicked(k);
    const ok = k === q.answer;
    setResults((r) => [...r, ok]);
    if (ok) playPop();
  }
  function next() {
    if (i + 1 < total) {
      setI(i + 1);
      setPicked(null);
      return;
    }
    const s = `${results.filter(Boolean).length}/${total}`;
    try {
      localStorage.setItem(keyFor(todayStr), s);
    } catch {}
    setDoneScore(s);
    setI(total);
  }

  // Finished earlier today: one quiet line, with a way to go again.
  if (stage === "done" || (stage === "idle" && doneScore)) {
    return (
      <button
        type="button"
        onClick={start}
        className="press-in flex w-full items-center gap-3 rounded-2xl bg-mint/60 px-4 py-3 text-left transition-colors hover:bg-mint"
      >
        <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-moss text-cream">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4L19 7" /></svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-pine">{t("daily.fix.title")}</span>
          <span className="block text-xs text-ink/75">{t("daily.fix.doneToday", { score: doneScore ?? "" })}</span>
        </span>
        <span className="text-xs font-semibold text-moss-600">{t("daily.fix.again")}</span>
      </button>
    );
  }

  if (stage === "idle") {
    return (
      <button
        type="button"
        onClick={start}
        className="press-in flex w-full items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3 text-left transition-colors hover:border-moss/50"
      >
        <FixMark />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-pine">{t("daily.fix.title")}</span>
          <span className="block text-xs text-ink/75">{t("daily.fix.sub", { n: total })}</span>
        </span>
        <span className="shrink-0 rounded-full bg-pine px-3 py-1.5 text-xs font-bold text-cream">{t("daily.fix.start")}</span>
      </button>
    );
  }

  const finished = i >= total;
  return (
    <section aria-label={t("daily.fix.title")} className="rounded-[var(--radius-card)] border border-line bg-paper p-4">
      <div className="flex items-center gap-3">
        <FixMark />
        <p className="min-w-0 flex-1 text-sm font-bold text-pine">{t("daily.fix.title")}</p>
        <div className="flex gap-1.5" aria-hidden>
          {items.map((_, k) => (
            <span
              key={k}
              className={`h-2.5 w-2.5 rounded-full ${
                results[k] === true ? "bg-moss" : results[k] === false ? "bg-apricot" : k === i ? "bg-pine" : "bg-line"
              }`}
            />
          ))}
        </div>
      </div>

      {finished ? (
        <div className="mt-3 grid justify-items-center gap-2 py-1 text-center">
          <p className="font-serif text-3xl font-bold text-pine">{score}/{total}</p>
          <p className="text-sm text-ink/75">{score === total ? t("daily.fix.perfect") : t("daily.fix.finished")}</p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <Link href="/write" className="press-in rounded-full bg-pine px-5 py-2 text-sm font-bold text-cream">
              {t("daily.fix.write")}
            </Link>
            <button type="button" onClick={() => setStage("done")} className="press-in rounded-full border border-line px-5 py-2 text-sm font-bold text-pine">
              {t("quiz.close")}
            </button>
          </div>
        </div>
      ) : q ? (
        <div key={i} className="quiz-q-in mt-3 grid gap-3">
          <p className="text-xs font-semibold text-muted">{q.kind === "blank" ? t("daily.fix.blank") : t("daily.fix.choose")}</p>
          {q.kind === "blank" && (
            <p className="text-center font-jp text-2xl font-bold leading-relaxed text-pine">
              {q.head}
              <span
                className={`mx-1 inline-block min-w-[2.5em] rounded-lg border-b-[3px] px-1.5 ${
                  picked === null ? "border-moss/60 text-transparent" : picked === q.answer ? "border-moss bg-mint" : "border-apricot bg-apricot/15"
                }`}
              >
                {picked === null ? "　" : q.choices[q.answer]}
              </span>
              {q.tail}
            </p>
          )}
          <div className={q.kind === "blank" ? "grid grid-cols-2 gap-2" : "grid gap-2"}>
            {q.choices.map((c, k) => {
              const state = picked === null ? "" : k === q.answer ? "quiz-ok" : k === picked ? "quiz-ng" : "opacity-45";
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => choose(k)}
                  disabled={picked !== null}
                  className={`press-in rounded-2xl border-[1.5px] border-line bg-paper px-4 py-2.5 font-jp text-base transition-colors enabled:hover:border-moss ${
                    q.kind === "blank" ? "text-center text-lg" : "text-left"
                  } ${state}`}
                >
                  {q.kind === "blank" ? c : <Furigana text={c} />}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div
              role="status"
              className={`quiz-feedback grid gap-1 rounded-2xl px-3 py-2.5 text-sm ${picked === q.answer ? "bg-mint text-pine" : "bg-apricot/15 text-ink"}`}
            >
              <p>
                <b>{picked === q.answer ? t("quiz.correct") : t("quiz.wrong")}</b>{" "}
                <span className="font-jp">
                  <Furigana text={q.item.after} />
                </span>
              </p>
              <p className="text-xs text-ink/70">
                {t("daily.fix.youWrote")} <span className="font-jp line-through decoration-apricot/70"><Furigana text={q.item.before} /></span>
              </p>
              {q.item.note && (
                <p className="text-xs leading-relaxed text-ink/75">
                  <NoRuby text={q.item.note} />
                </p>
              )}
            </div>
          )}
          {picked !== null && (
            <div className="flex justify-end">
              <button type="button" onClick={next} className="press-in rounded-full bg-pine px-5 py-2 text-sm font-bold text-cream">
                {i + 1 < total ? t("quiz.next") : t("quiz.seeResult")}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

/** A small red-pen mark: the correction coming back. */
function FixMark() {
  return (
    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-apricot/15">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="var(--color-apricot)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 16c3-1 5 1 8 0" />
        <path d="M14.5 4.5l5 5L11 18H6v-5z" fill="var(--color-paper)" />
        <path d="M12.5 6.5l5 5" />
      </svg>
    </span>
  );
}
