/**
 * Obie's wardrobe: outfits unlocked by reaching places on the walk (total
 * diaries, the same count as the walk and the stamp book — never the streak).
 * The choice is kept on this device (localStorage) and applied as
 * html[data-outfit] — see ObieSeason.tsx and the inline script in
 * app/layout.tsx. "season" is the default: Obie dresses for the month.
 */
export const OUTFIT_KEY = "nihongo-diary-outfit";
/** Also kept in a cookie (2026-12-03), so the server renders Obie already
 *  dressed: data-outfit on the (app) layout's wrapper. localStorage alone was
 *  read only by a script in the browser, and a choice that did not survive on
 *  a device looked like it had not been saved. */
export const OUTFIT_COOKIE = "obie_outfit";

export function isOutfitId(v: string | null | undefined): v is OutfitId {
  return !!v && OUTFITS.some((o) => o.id === v);
}

export type OutfitId =
  | "season"
  | "none"
  | "bandana"
  | "blossom"
  | "beret"
  | "bowtie"
  | "scarf"
  | "leaf"
  | "cap"
  | "strawhat"
  | "crown";

/** In unlock order; `at` is the number of diaries (a walk destination). */
export const OUTFITS: { id: OutfitId; at: number }[] = [
  { id: "season", at: 0 },
  { id: "none", at: 0 },
  { id: "bandana", at: 5 },
  { id: "blossom", at: 10 },
  { id: "beret", at: 20 },
  { id: "bowtie", at: 30 },
  { id: "scarf", at: 45 },
  { id: "leaf", at: 60 },
  { id: "cap", at: 80 },
  { id: "strawhat", at: 100 },
  { id: "crown", at: 200 },
];

/** Inline script for <head>: apply the saved outfit before first paint, and
 *  copy a choice saved only in localStorage (before the cookie existed) into
 *  the cookie, so the server renders it from then on. */
export const OUTFIT_BOOT_SCRIPT = `try{var m=document.cookie.match(/(?:^|; )${OUTFIT_COOKIE}=([^;]+)/);var o=(m&&decodeURIComponent(m[1]))||localStorage.getItem(${JSON.stringify(OUTFIT_KEY)});if(o&&!m)document.cookie="${OUTFIT_COOKIE}="+encodeURIComponent(o)+"; path=/; max-age=34560000; samesite=lax";if(o&&o!=="season")document.documentElement.dataset.outfit=o}catch(e){}`;

/** Save the choice everywhere it is read, and apply it to the page now. */
export function saveOutfit(id: OutfitId): void {
  try {
    window.localStorage.setItem(OUTFIT_KEY, id);
  } catch {
    // cookie below still works
  }
  document.cookie = `${OUTFIT_COOKIE}=${encodeURIComponent(id)}; path=/; max-age=${60 * 60 * 24 * 400}; samesite=lax`;
  const targets = [document.documentElement, ...Array.from(document.querySelectorAll<HTMLElement>("[data-outfit-root]"))];
  for (const el of targets) el.dataset.outfit = id;
}

/** The saved choice in the browser: cookie first, then localStorage. */
export function readOutfit(): OutfitId {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${OUTFIT_COOKIE}=([^;]+)`));
    const v = (m && decodeURIComponent(m[1])) || window.localStorage.getItem(OUTFIT_KEY);
    return isOutfitId(v) ? v : "season";
  } catch {
    return "season";
  }
}
