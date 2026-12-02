"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/contexts/locale";
import { Furigana } from "@/components/Furigana";
import { ObieFront } from "@/components/ObieFront";
import { stripRubyText } from "@/lib/furigana";
import { buildQuestions, type Question, type QuizWord } from "@/lib/quiz";
import { playPop } from "@/lib/sfx";
import type { MistakeItem, VocabItem } from "@/lib/types";

/**
 * Obie's quiz — two or three quick questions after a diary is saved, from
 * what the learner has already met:
 *
 *   meaning  a word → pick its meaning from four
 *   reading  a word with kanji → pick its reading from four
 *   natural  a past correction → pick the natural version of two
 *
 * Words come from the vocabulary book (vocabulary_entries) and from the words
 * past corrections taught (diary_entries.useful_vocabulary); the two-way
 * choices from past corrections' key_mistakes. All read with the learner's
 * own client, under RLS, and nothing is written: no answers are stored and no
 * AI is called, so it costs nothing per question. On every plan.
 *
 * The just-saved diary is left out (excludeDiaryId) — its correction is on
 * the screen already. Questions asked recently on this device are skipped
 * (localStorage, best effort). With nothing to ask, nothing renders.
 */

const RECENT_KEY = "nihongo-diary-quiz-recent";
const RECENT_MAX = 40;

function readRecent(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function writeRecent(keys: string[]): void {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(keys.slice(-RECENT_MAX)));
  } catch {
    // Private mode: questions may repeat sooner. Nothing else is lost.
  }
}

export function ObieQuiz({ excludeDiaryId }: { excludeDiaryId?: string }) {
  const t = useT();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [closed, setClosed] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      let diaryQuery = supabase
        .from("diary_entries")
        .select("id, key_mistakes, useful_vocabulary")
        .eq("user_id", user.id)
        .not("key_mistakes", "is", null)
        .order("diary_date", { ascending: false })
        .limit(30);
      if (excludeDiaryId) diaryQuery = diaryQuery.neq("id", excludeDiaryId);
      const [{ data: vocabRows }, { data: diaryRows }] = await Promise.all([
        supabase
          .from("vocabulary_entries")
          .select("word, reading, meaning")
          .eq("user_id", user.id)
          .eq("entry_type", "word")
          .order("created_at", { ascending: false })
          .limit(200),
        diaryQuery,
      ]);
      if (cancelled) return;

      const words = new Map<string, QuizWord>();
      for (const v of vocabRows ?? []) {
        if (v.word && v.meaning) words.set(v.word, { word: v.word, reading: v.reading ?? "", meaning: v.meaning });
      }
      const mistakes: MistakeItem[] = [];
      for (const d of diaryRows ?? []) {
        for (const v of (d.useful_vocabulary as VocabItem[] | null) ?? []) {
          if (v?.word && v.meaning && !words.has(v.word)) {
            words.set(v.word, { word: v.word, reading: String(v.reading ?? ""), meaning: String(v.meaning) });
          }
        }
        for (const m of (d.key_mistakes as MistakeItem[] | null) ?? []) if (m) mistakes.push(m);
      }
      const qs = buildQuestions([...words.values()], mistakes, new Set(readRecent()));
      if (qs.length > 0) writeRecent([...readRecent(), ...qs.map((q) => q.key)]);
      setQuestions(qs);
    })().catch(() => setQuestions([]));
    return () => {
      cancelled = true;
    };
  }, [excludeDiaryId]);

  useEffect(() => {
    if (picked !== null) nextRef.current?.focus();
  }, [picked]);

  if (closed || !questions || questions.length === 0) return null;
  const total = questions.length;
  const done = i >= total;
  const q = questions[Math.min(i, total - 1)];
  const lastOk = results[results.length - 1];

  function choose(k: number) {
    if (picked !== null) return;
    const ok = k === q.answer;
    setPicked(k);
    setResults((r) => [...r, ok]);
    if (ok) playPop();
  }
  function next() {
    setPicked(null);
    setI((n) => n + 1);
  }

  const score = results.filter(Boolean).length;
  const obieAct = done ? "obie-act-cheer" : picked === null ? "obie-act-rest" : lastOk ? "obie-act-cheer" : "obie-act-tilt";

  return (
    <section
      aria-label={t("quiz.title")}
      className="quiz-card-in rounded-[var(--radius-card)] border border-line bg-paper p-4 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <ObieFront key={`${i}-${picked ?? "q"}`} className={`h-12 w-11 shrink-0 ${obieAct}`} />
        <div className="min-w-0">
          <p className="text-sm font-bold text-pine">{t("quiz.title")}</p>
          {!done && (
            <p className="text-xs text-muted">
              {t("quiz.progress", { n: i + 1, total })} · {t(`quiz.kind.${q.kind}`)}
            </p>
          )}
        </div>
        <div className="ml-auto flex gap-1.5" aria-hidden>
          {questions.map((_, k) => (
            <span
              key={k}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                results[k] === true ? "bg-moss" : results[k] === false ? "bg-apricot" : k === i ? "bg-pine" : "bg-line"
              }`}
            />
          ))}
        </div>
      </div>

      {done ? (
        <div className="mt-3 grid justify-items-center gap-2 py-2 text-center">
          <p className="font-serif text-3xl font-bold text-pine">{t("quiz.score", { n: score, total })}</p>
          <p className="text-sm text-ink/75">{score === total ? t("quiz.perfect") : t("quiz.done")}</p>
          <button type="button" onClick={() => setClosed(true)} className="press-in mt-1 rounded-full bg-pine px-5 py-2 text-sm font-bold text-cream">
            {t("quiz.close")}
          </button>
        </div>
      ) : (
        <div key={i} className="quiz-q-in mt-3 grid gap-3">
          <p className="text-xs font-semibold text-muted">{t(`quiz.prompt.${q.kind}`)}</p>
          {q.kind !== "natural" && (
            <p className="text-center font-jp text-3xl font-bold text-pine">
              {/* The reading question shows the bare word — its reading is the
                  answer. The meaning question shows it with furigana. */}
              {q.kind === "reading" ? stripRubyText(q.word) : <Furigana text={q.display} />}
            </p>
          )}
          <div className="grid gap-2">
            {q.choices.map((c, k) => {
              const state =
                picked === null ? "" : k === q.answer ? "quiz-ok" : k === picked ? "quiz-ng" : "opacity-45";
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => choose(k)}
                  disabled={picked !== null}
                  className={`press-in rounded-2xl border-[1.5px] border-line bg-paper px-4 py-2.5 text-left text-[15px] transition-colors enabled:hover:border-moss ${
                    q.kind === "meaning" ? "" : "font-jp"
                  } ${state}`}
                >
                  {/* Both choices carry furigana (lib/quiz.ts, withBorrowedReadings). */}
                  {q.kind === "natural" ? <Furigana text={c} /> : c}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div
              role="status"
              className={`quiz-feedback flex items-start gap-2 rounded-2xl px-3 py-2.5 text-sm ${
                lastOk ? "bg-mint text-pine" : "bg-apricot/15 text-ink"
              }`}
            >
              <span aria-hidden>{lastOk ? "🎉" : "💡"}</span>
              <span>
                <b>{lastOk ? t("quiz.correct") : t("quiz.wrong")}</b> <Furigana text={q.note} className="font-jp" />
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setClosed(true)} className="px-2 py-1.5 text-sm text-muted hover:text-pine">
              {t("quiz.skip")}
            </button>
            {picked !== null && (
              <button ref={nextRef} type="button" onClick={next} className="press-in rounded-full bg-pine px-5 py-2 text-sm font-bold text-cream">
                {i + 1 < total ? t("quiz.next") : t("quiz.seeResult")}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
