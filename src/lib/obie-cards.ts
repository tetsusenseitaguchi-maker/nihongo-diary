/**
 * オビ図鑑 — the cards in Obie's gift box.
 *
 * Every saved diary comes with one gift, and the card inside is decided by the
 * diary's id: the same diary always gives the same card, on every device, for
 * ever. So there is no table of "what this learner owns" — the collection is
 * worked out from the diary ids themselves (see collectionFrom). Nothing new
 * is stored in the database; whether a gift has been *opened* yet is only
 * remembered in this browser (lib/obie-gift-opened.ts), which affects the
 * unwrapping moment and nothing else.
 *
 * A learner who has written before this existed therefore opens the 図鑑 to
 * find a collection already waiting — one card per diary they have kept.
 *
 * Rarity: about 70% ふつう, 24% レア, 6% とくべつ. The roll and the pick come
 * from two different slices of the same hash, so a rare card is not tied to
 * the first letters of an id.
 *
 * The words are learning content: a sound word or a short phrase for what
 * Obie is doing, with readings, and an English gloss.
 */

export type Rarity = "common" | "rare" | "special";

export type ObieCard = {
  id: string;
  img: string;
  /** Japanese, with readings in the Furigana component's 漢字(かんじ) form. */
  jp: string;
  en: string;
  rarity: Rarity;
};

export const OBIE_CARDS: ObieCard[] = [
  // ふつう
  { id: "sitting", img: "/obie/obie-sitting.webp", jp: "おすわり", en: "sitting nicely", rarity: "common" },
  { id: "walking", img: "/obie/obie-walking.webp", jp: "てくてく", en: "walking along", rarity: "common" },
  { id: "eating", img: "/obie/obie-eating.webp", jp: "もぐもぐ", en: "munching", rarity: "common" },
  { id: "drinking", img: "/obie/obie-drinking.webp", jp: "ごくごく", en: "gulping it down", rarity: "common" },
  { id: "reading", img: "/obie/obie-reading.webp", jp: "本(ほん)を読(よ)む", en: "reading a book", rarity: "common" },
  { id: "writing", img: "/obie/obie-writing.webp", jp: "日記(にっき)を書(か)く", en: "writing a diary", rarity: "common" },
  { id: "thinking", img: "/obie/obie-thinking.webp", jp: "うーん", en: "hmm, thinking", rarity: "common" },
  { id: "listening", img: "/obie/obie-listening.webp", jp: "ふむふむ", en: "listening closely", rarity: "common" },
  { id: "tired", img: "/obie/obie-tired.webp", jp: "くたくた", en: "worn out", rarity: "common" },
  { id: "rainy", img: "/obie/obie-rainy.webp", jp: "しとしと", en: "gentle rain", rarity: "common" },
  // レア
  { id: "running", img: "/obie/obie-running.webp", jp: "ダッシュ！", en: "dashing!", rarity: "rare" },
  { id: "sleeping", img: "/obie/obie-sleeping.webp", jp: "すやすや", en: "sound asleep", rarity: "rare" },
  { id: "cleaning", img: "/obie/obie-cleaning.webp", jp: "ピカピカ", en: "sparkling clean", rarity: "rare" },
  { id: "cold", img: "/obie/obie-cold.webp", jp: "さむい〜", en: "so cold", rarity: "rare" },
  { id: "hot", img: "/obie/obie-hot.webp", jp: "あつい〜", en: "so hot", rarity: "rare" },
  { id: "phone", img: "/obie/obie-phone.webp", jp: "もしもし", en: "hello? (on the phone)", rarity: "rare" },
  { id: "shoes", img: "/obie/obie-shoes.webp", jp: "お出(で)かけ", en: "heading out", rarity: "rare" },
  // とくべつ
  { id: "laughing", img: "/obie/obie-laughing.webp", jp: "あはは！", en: "laughing out loud", rarity: "special" },
  { id: "surprised", img: "/obie/obie-surprised.webp", jp: "びっくり！", en: "surprised!", rarity: "special" },
  { id: "angry", img: "/obie/obie-angry.webp", jp: "ぷんぷん", en: "in a huff", rarity: "special" },
  { id: "sorry", img: "/obie/obie-sorry.webp", jp: "ごめんね", en: "sorry!", rarity: "special" },
];

const BY_RARITY: Record<Rarity, ObieCard[]> = {
  common: OBIE_CARDS.filter((c) => c.rarity === "common"),
  rare: OBIE_CARDS.filter((c) => c.rarity === "rare"),
  special: OBIE_CARDS.filter((c) => c.rarity === "special"),
};

/** FNV-1a, 32-bit. Stable across browsers and the server. */
function hash(s: string, seed = 0x811c9dc5): number {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** The card in the gift that came with this diary. */
export function cardForDiary(diaryId: string): ObieCard {
  const roll = hash(diaryId) % 100;
  const rarity: Rarity = roll < 6 ? "special" : roll < 30 ? "rare" : "common";
  const pool = BY_RARITY[rarity];
  return pool[hash(diaryId, 0x9e3779b9) % pool.length];
}

/** Card id → how many of the learner's diaries gave it. */
export function collectionFrom(diaryIds: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const id of diaryIds) {
    const c = cardForDiary(id).id;
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return counts;
}
