/**
 * Which of Obie's gifts this browser has already unwrapped.
 *
 * Only the unwrapping moment depends on it: an opened gift shows its card
 * straight away instead of the closed box. What the learner owns never depends
 * on it (see lib/obie-cards.ts — the collection comes from the diary ids), so
 * clearing storage or switching phones loses nothing but the moment.
 */
const KEY = "nd_gifts_opened";
const KEEP = 300;

function read(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function isGiftOpened(diaryId: string): boolean {
  return read().includes(diaryId);
}

export function markGiftOpened(diaryId: string): void {
  try {
    const ids = read().filter((x) => x !== diaryId);
    ids.push(diaryId);
    window.localStorage.setItem(KEY, JSON.stringify(ids.slice(-KEEP)));
  } catch {
    // Blocked storage: the box simply closes again next time.
  }
}
