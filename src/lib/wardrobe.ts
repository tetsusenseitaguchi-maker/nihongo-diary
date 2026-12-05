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
  | "crown"
  // From Obie's gift box (lib/gifts.ts), not from the walk.
  | "ribbon"
  | "beanie"
  | "bell"
  | "partyhat"
  | "necktie"
  | "sunflower"
  | "headphones"
  | "chefhat"
  | "bunny";

/**
 * In unlock order; `at` is the number of diaries (a walk destination).
 * gift: true — not unlocked by the walk but by Obie's gift box (lib/gifts.ts);
 * `at` is unused for those.
 */
export const OUTFITS: { id: OutfitId; at: number; gift?: true }[] = [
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
  { id: "ribbon", at: 0, gift: true },
  { id: "beanie", at: 0, gift: true },
  { id: "bell", at: 0, gift: true },
  { id: "partyhat", at: 0, gift: true },
  { id: "necktie", at: 0, gift: true },
  { id: "sunflower", at: 0, gift: true },
  { id: "headphones", at: 0, gift: true },
  { id: "chefhat", at: 0, gift: true },
  { id: "bunny", at: 0, gift: true },
];

/* ── Face (2026-12-05) ──────────────────────────────────────────────────────
   A second slot, worn together with the outfit: glasses from the gift box.
   Same mechanics as the outfit — cookie for the server render, localStorage
   as a copy, data-face on html and on the (app) wrapper, CSS shows the one
   chosen (see "Obie's face things" in globals.css). */
export type FaceId = "none" | "roundglasses" | "sunglasses" | "heartglasses" | "starglasses";
export const FACES: FaceId[] = ["none", "roundglasses", "sunglasses", "heartglasses", "starglasses"];
export const FACE_KEY = "nihongo-diary-face";
export const FACE_COOKIE = "obie_face";

export function isFaceId(v: string | null | undefined): v is FaceId {
  return !!v && (FACES as string[]).includes(v);
}

export function saveFace(id: FaceId): void {
  try {
    window.localStorage.setItem(FACE_KEY, id);
  } catch {
    // cookie below still works
  }
  document.cookie = `${FACE_COOKIE}=${encodeURIComponent(id)}; path=/; max-age=${60 * 60 * 24 * 400}; samesite=lax`;
  const targets = [document.documentElement, ...Array.from(document.querySelectorAll<HTMLElement>("[data-outfit-root]"))];
  for (const el of targets) el.dataset.face = id;
}

export function readFace(): FaceId {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${FACE_COOKIE}=([^;]+)`));
    const v = (m && decodeURIComponent(m[1])) || window.localStorage.getItem(FACE_KEY);
    return isFaceId(v) ? v : "none";
  } catch {
    return "none";
  }
}

/** Inline script for <head>: apply the saved outfit before first paint, and
 *  copy a choice saved only in localStorage (before the cookie existed) into
 *  the cookie, so the server renders it from then on. */
export const OUTFIT_BOOT_SCRIPT = `try{var m=document.cookie.match(/(?:^|; )${OUTFIT_COOKIE}=([^;]+)/);var o=(m&&decodeURIComponent(m[1]))||localStorage.getItem(${JSON.stringify(OUTFIT_KEY)});if(o&&!m)document.cookie="${OUTFIT_COOKIE}="+encodeURIComponent(o)+"; path=/; max-age=34560000; samesite=lax";if(o&&o!=="season")document.documentElement.dataset.outfit=o;var f=document.cookie.match(/(?:^|; )${FACE_COOKIE}=([^;]+)/);var fv=(f&&decodeURIComponent(f[1]))||localStorage.getItem(${JSON.stringify(FACE_KEY)});if(fv&&fv!=="none")document.documentElement.dataset.face=fv}catch(e){}`;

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
