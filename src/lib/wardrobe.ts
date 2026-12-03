/**
 * Obie's wardrobe: outfits unlocked by reaching places on the walk (total
 * diaries, the same count as the walk and the stamp book — never the streak).
 * The choice is kept on this device (localStorage) and applied as
 * html[data-outfit] — see ObieSeason.tsx and the inline script in
 * app/layout.tsx. "season" is the default: Obie dresses for the month.
 */
export const OUTFIT_KEY = "nihongo-diary-outfit";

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

/** Inline script for <head>: apply the saved outfit before first paint. */
export const OUTFIT_BOOT_SCRIPT = `try{var o=localStorage.getItem(${JSON.stringify(OUTFIT_KEY)});if(o&&o!=="season")document.documentElement.dataset.outfit=o}catch(e){}`;
