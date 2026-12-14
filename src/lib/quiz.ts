import { parseRubySegments, vocabWordText } from "@/lib/furigana";
import { QUIZ_ART, artFor, nearArt } from "@/lib/quiz-art";

/**
 * Picks Obie's quiz questions (see ObieQuiz) from words and past corrections.
 * Pure: no I/O, so it can be tested on its own. Random order each call.
 */

/** 2026-12-02: five questions a round (was three). */
export const QUIZ_COUNT = 5;

export type Question =
  | { key: string; kind: "meaning"; word: string; display: string; choices: string[]; answer: number; note: string; art?: string }
  | { key: string; kind: "picture"; word: string; art: string; choices: string[]; answer: number; note: string }
  | { key: string; kind: "reading"; word: string; choices: string[]; answer: number; note: string }
  | { key: string; kind: "natural"; choices: string[]; answer: number; note: string };

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Four choices: the right one and three others, shuffled. Null if there are not three others. */
function fourWay(right: string, pool: string[]): { choices: string[]; answer: number } | null {
  const others = shuffle([...new Set(pool.filter((p) => p && p !== right))]).slice(0, 3);
  if (others.length < 3) return null;
  const choices = shuffle([right, ...others]);
  return { choices, answer: choices.indexOf(right) };
}

export interface QuizWord {
  word: string;
  reading: string;
  meaning: string;
}

/**
 * `count` questions (QUIZ_COUNT by default). With `onlyFresh`, nothing in
 * `recent` is asked again and fewer (or none) come back when the pool runs
 * out — used for "one more round", where repeating the round just played
 * would feel broken. Without it, a small pool falls back to repeats so the
 * first round is never empty.
 */
export function buildQuestions(
  words: QuizWord[],
  recent: Set<string>,
  count: number = QUIZ_COUNT,
  onlyFresh = false,
  /** Picture questions (lib/quiz-art.ts) — everyday N5–N4 things, so for
   *  learners writing at that level (ObieQuiz decides from their latest
   *  diary's level). Above it a picture of a dog is too easy to be worth a
   *  question, and their own words are asked by meaning only. */
  pictures = true,
): Question[] {
  const meanings = words.map((w) => w.meaning);
  const candidates: Question[] = [];

  for (const w of words) {
    const m = fourWay(w.meaning, meanings);
    // display: the word with its reading as furigana, for the question.
    const display = vocabWordText(w.word, w.reading);
    const art = artFor(w.word, w.reading) ?? undefined;
    if (m) candidates.push({ key: `m:${w.word}`, kind: "meaning", word: w.word, display, ...m, note: `${display} = ${w.meaning}`, art });
    // 2026-12-14: a word with a picture (lib/quiz-art.ts) can also be asked
    // the other way round — the picture, pick the word. The other three come
    // from the learner's own words first, then from the picture words.
    if (art && pictures) {
      const others = [...words.map((o) => vocabWordText(o.word, o.reading)), ...Object.values(QUIZ_ART).map((a) => vocabWordText(a.word, a.reading))];
      const p = fourWay(display, others.filter((o) => { const oa = artFor(o); return !oa || !nearArt(oa, art); }));
      if (p) candidates.push({ key: `p:${w.word}`, kind: "picture", word: w.word, art, ...p, note: `${display} = ${w.meaning}` });
    }
    // 2026-12-02: no "how do you read this kanji" questions any more — the
    // quiz is about vocabulary (what a word means) and corrections, not
    // kanji readings (Tetsu's call). The "reading" kind stays in the type so
    // old keys in localStorage still parse.
  }
  // 2026-12-02: meaning questions only (Tetsu's call). The kanji-reading
  // and "which is natural?" kinds are no longer built; they stay in the
  // Question type so old keys in localStorage still parse.

  // Not asked recently; one question per word; a mix of kinds where possible.
  const fresh = shuffle(candidates.filter((q) => !recent.has(q.key)));
  const pool = onlyFresh || fresh.length >= count ? fresh : shuffle(candidates);
  const picked: Question[] = [];
  const usedWords = new Set<string>();
  // Pictures first, then meanings, in turn — one question per word.
  const kinds = ["picture", "meaning"] as const;
  // Alternate the kinds; enough passes to fill `count` even when only one
  // kind has questions (a learner with saved words but no corrections yet).
  for (let pass = 0; pass < count && picked.length < count; pass++) {
    for (const kind of kinds) {
      if (picked.length >= count) break;
      const q = pool.find(
        (c) => c.kind === kind && !picked.includes(c) && !("word" in c && usedWords.has(c.word)),
      );
      if (q) {
        picked.push(q);
        if ("word" in q) usedWords.add(q.word);
      }
    }
  }
  return picked;
}


/**
 * `text` with furigana added from `source`: every kanji word that `source`
 * gives a reading for is written as 漢字(かな) where it appears in `text`.
 * Text that already carries readings is returned as it is.
 */
export function withBorrowedReadings(text: string, source: string): string {
  if (/<ruby>|[一-鿿々〆ヶ][(（]/.test(text)) return text;
  const readings = new Map<string, string>();
  for (const seg of parseRubySegments(source)) {
    if (seg.type === "ruby" && seg.base && seg.rt) readings.set(seg.base, seg.rt);
  }
  if (readings.size === 0) return text;
  const bases = [...readings.keys()].sort((a, b) => b.length - a.length);
  let out = "";
  for (let i = 0; i < text.length; ) {
    const base = bases.find((b) => text.startsWith(b, i));
    if (base) {
      out += `${base}(${readings.get(base)})`;
      i += base.length;
    } else {
      out += text[i];
      i += 1;
    }
  }
  return out;
}
