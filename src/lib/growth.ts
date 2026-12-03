/**
 * "Your growth": how the learner's diaries have changed over the last eight
 * weeks, week by week (Monday-start, like the weekly goal).
 *
 *   diaries   — how many were written
 *   chars     — average length of one diary (characters, as written)
 *   fixes     — average number of corrections per corrected diary
 *               (key_mistakes), fewer being better
 *
 * Pure: the dashboard passes the rows it already has plus one small query for
 * key_mistakes in the window. The summary compares the last four weeks with
 * the four before them, only where both halves have data.
 */

export const GROWTH_WEEKS = 8;

export type GrowthWeek = {
  /** Monday of the week, YYYY-MM-DD. */
  start: string;
  diaries: number;
  /** Average characters per diary, or null when nothing was written. */
  chars: number | null;
  /** Average corrections per corrected diary, or null when none were corrected. */
  fixes: number | null;
};

export type GrowthSummary = {
  weeks: GrowthWeek[];
  /** % change, last 4 weeks vs the 4 before (rounded). Null when not comparable. */
  charsChange: number | null;
  fixesChange: number | null;
  diariesChange: number | null;
  /** Weeks in the window with at least one diary. */
  activeWeeks: number;
};

function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function mondayOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** First day of the window, for the key_mistakes query. */
export function growthWindowStart(todayStr: string): string {
  return addDays(mondayOf(todayStr), -7 * (GROWTH_WEEKS - 1));
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

function change(recent: number | null, before: number | null): number | null {
  if (recent === null || before === null || before === 0) return null;
  return Math.round(((recent - before) / before) * 100);
}

export function computeGrowth(
  todayStr: string,
  entries: { diary_date: string; original_text: string | null }[],
  corrected: { diary_date: string; fixes: number }[],
): GrowthSummary {
  const first = growthWindowStart(todayStr);
  const starts = Array.from({ length: GROWTH_WEEKS }, (_, i) => addDays(first, 7 * i));
  const chars = starts.map(() => [] as number[]);
  const fixes = starts.map(() => [] as number[]);
  const idx = (date: string) => starts.indexOf(mondayOf(date));

  for (const e of entries) {
    if (e.diary_date < first) continue;
    const i = idx(e.diary_date);
    if (i >= 0) chars[i].push((e.original_text ?? "").replace(/\s/g, "").length);
  }
  for (const c of corrected) {
    if (c.diary_date < first) continue;
    const i = idx(c.diary_date);
    if (i >= 0) fixes[i].push(c.fixes);
  }

  const weeks: GrowthWeek[] = starts.map((start, i) => ({
    start,
    diaries: chars[i].length,
    chars: avg(chars[i]) === null ? null : Math.round(avg(chars[i])!),
    fixes: avg(fixes[i]) === null ? null : Math.round(avg(fixes[i])! * 10) / 10,
  }));

  const half = GROWTH_WEEKS / 2;
  const flat = (arrs: number[][], from: number, to: number) => arrs.slice(from, to).flat();
  return {
    weeks,
    charsChange: change(avg(flat(chars, half, GROWTH_WEEKS)), avg(flat(chars, 0, half))),
    fixesChange: change(avg(flat(fixes, half, GROWTH_WEEKS)), avg(flat(fixes, 0, half))),
    diariesChange: change(flat(chars, half, GROWTH_WEEKS).length, flat(chars, 0, half).length),
    activeWeeks: weeks.filter((w) => w.diaries > 0).length,
  };
}
