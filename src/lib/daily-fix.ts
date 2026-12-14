/**
 * 前回の直し — up to three corrections from the learner's latest corrected
 * diary before today, asked back the next time they open the app.
 *
 * Built from key_mistakes ({before, after, note}). Two shapes:
 *   blank   the fix is a short piece inside the same words (学校[を→に]行きました):
 *           the shared words stay, the changed piece is a blank to fill, and
 *           the choices are the right piece and what the learner wrote. No
 *           third, made-up choice: a stray particle is often also grammatical
 *           (学校は行きました), and a question with two right answers teaches
 *           nothing.
 *   choose  anything else: the corrected version and what they wrote, pick
 *           the natural one.
 * Kanji-only suggestions (のみました → 飲みました) are left out: what the
 * learner wrote was not wrong, and there are no kanji-reading questions
 * (Tetsu's call, 2026-12-02).
 *
 * Pure: no React, no Supabase. The dashboard picks the items on the server;
 * DailyFix shuffles on the client.
 */
import { stripRubyText } from "@/lib/furigana";
import type { MistakeItem } from "@/lib/types";

export const DAILY_FIX_COUNT = 3;

export type FixQuestion =
  | { kind: "blank"; head: string; tail: string; choices: string[]; answer: number; mine: number; item: MistakeItem }
  | { kind: "choose"; choices: string[]; answer: number; mine: number; item: MistakeItem };

const KANJI = /[一-鿿々〆ヶ]/u;
const KANA_ONLY = /^[぀-ヿー\s、。！？!?]+$/u;

const plain = (s: string) => stripRubyText(s ?? "").replace(/[(（][^)）]*[)）]/g, "").trim();

/** のみました → 飲みました, えいが → 映画: a kanji suggestion, not a mistake. */
function kanjiOnly(before: string, after: string): boolean {
  if (!KANA_ONLY.test(before) || !KANJI.test(after)) return false;
  const tail = after.match(/[぀-ゟ]*$/u)?.[0] ?? "";
  return before.endsWith(tail);
}

/** The items worth asking, in the order the correction gave them. */
export function pickFixes(items: MistakeItem[] | null | undefined): MistakeItem[] {
  const out: MistakeItem[] = [];
  const seen = new Set<string>();
  for (const m of items ?? []) {
    if (!m?.before || !m?.after) continue;
    const b = plain(m.before);
    const a = plain(m.after);
    if (!b || !a || a === b || kanjiOnly(b, a) || seen.has(a)) continue;
    seen.add(a);
    out.push(m);
    if (out.length >= DAILY_FIX_COUNT) break;
  }
  return out;
}

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildFix(item: MistakeItem): FixQuestion {
  const b = [...plain(item.before)];
  const a = [...plain(item.after)];
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  const right = a.slice(p, a.length - s).join("");
  const wrong = b.slice(p, b.length - s).join("");
  // At least two characters of shared words around the blank, or there is
  // nothing to read it in (今日は from きょうは私は is a choose).
  if (p + s >= 2 && right && wrong && [...right].length <= 5 && [...wrong].length <= 5) {
    const choices = shuffle([right, wrong]);
    return {
      kind: "blank",
      head: a.slice(0, p).join(""),
      tail: a.slice(a.length - s).join(""),
      choices,
      answer: choices.indexOf(right),
      mine: choices.indexOf(wrong),
      item,
    };
  }
  const choices = shuffle([item.after, item.before]);
  return { kind: "choose", choices, answer: choices.indexOf(item.after), mine: choices.indexOf(item.before), item };
}
