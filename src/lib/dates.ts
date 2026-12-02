export function formatLong(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShort(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function monthLabel(year: number, month: number, locale = "en-US"): string {
  return new Date(year, month, 1).toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
}

export interface CalendarCell {
  day: number | null;
}

/** Build a 6x7 grid (Sun–Sat) for the given month. */
export function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: CalendarCell[] = [];

  for (let i = 0; i < firstWeekday; i++) cells.push({ day: null });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d });
  while (cells.length % 7 !== 0) cells.push({ day: null });

  return cells;
}

export const weekdayLabels = ["S", "M", "T", "W", "T", "F", "S"];

/** Sunday-first one-letter weekday names in `locale` (日 月 火… in Japanese). */
export function weekdayLabelsFor(locale: string): string[] {
  // 2026-11-01 is a Sunday.
  return Array.from({ length: 7 }, (_, i) =>
    new Date(Date.UTC(2026, 10, 1 + i)).toLocaleDateString(locale, { weekday: "narrow", timeZone: "UTC" }),
  );
}
