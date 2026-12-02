/**
 * "On this day": a diary the learner wrote exactly a week, a month, three or
 * six months, or a year before today. The longest gap wins, because the
 * further back it is, the more the learner will see they have changed.
 *
 * Exact dates only, so it turns up now and then rather than every day —
 * that is the point: a small surprise, not a fixed block.
 */
export type AgoKey = "year" | "months6" | "months3" | "month" | "week";

const STEPS: { key: AgoKey; months?: number; days?: number }[] = [
  { key: "year", months: 12 },
  { key: "months6", months: 6 },
  { key: "months3", months: 3 },
  { key: "month", months: 1 },
  { key: "week", days: 7 },
];

/** `dateStr` moved back, or null when the month has no such day (31 → Feb). */
function back(dateStr: string, months = 0, days = 0): string | null {
  const d = new Date(`${dateStr}T00:00:00Z`);
  const day = d.getUTCDate();
  if (months) {
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - months);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    if (day > last) return null;
    d.setUTCDate(day);
  }
  if (days) d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export function onThisDay<T extends { diary_date: string }>(
  todayStr: string,
  entries: T[],
): { entry: T; ago: AgoKey } | null {
  for (const s of STEPS) {
    const target = back(todayStr, s.months, s.days);
    if (!target) continue;
    const entry = entries.find((e) => e.diary_date === target);
    if (entry) return { entry, ago: s.key };
  }
  return null;
}
