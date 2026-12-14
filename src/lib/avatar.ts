import { GIFT_ITEMS } from "@/lib/gifts";

/**
 * The learner's own avatar — a small, round, full-body figure drawn in Obie's
 * style, who stands beside Obie and stands in for the learner wherever a
 * face is shown (feed, comments, notifications, profile). Stored as
 * profiles.avatar (jsonb, see supabase/protect-billing-and-avatar.sql),
 * readable by everyone like the rest of a public profile, written by the
 * learner through the profile's own "update your own row" policy.
 *
 * Every field has a default, so an avatar saved by an older version (fewer
 * fields) still parses into a complete one. Glasses, hats and the neck item
 * come from Obie's gift box (see GLASSES / HATS / NECKS below).
 */

export const SKINS = ["#FCE3CF", "#F5CBA7", "#E9B48A", "#D39A6C", "#B37A4E", "#925C36", "#6F4327", "#4E2F1B"] as const;
export const HAIR_COLORS = ["#231710", "#45291A", "#6E4024", "#A2582A", "#C98A45", "#E2C07E", "#EFE6D2", "#9C9C9C", "#B8402B", "#2F3E66"] as const;
export const EYE_COLORS = ["#2B1A12", "#6B3E1F", "#9A6B2F", "#3E6FA8", "#4A7D4A", "#7A7F86", "#6FB8D8", "#8A5AA8", "#C9A227", "#B7412F"] as const;
// Append only: a saved avatar stores the index. 2026-12-14: classic menswear
// colours — navy, camel, olive, burgundy, oatmeal, oxford blue, white,
// saddle brown, charcoal, forest.
export const TOP_COLORS = ["#233d30", "#E0915C", "#4B7FC4", "#F3E6CF", "#6E6E73", "#E88AA6", "#5E9E7A", "#3A3F4B", "#E9C25A", "#B23A3A", "#1F2A44", "#B98A5A", "#5D6440", "#6E2333", "#D8CDB8", "#A9C3E0", "#F7F5F0", "#5A3A26", "#3B3D42", "#2F4A3A"] as const;
// Append only (index stored). 2026-12-14: stone, navy, cream, brown, raw indigo;
// then charcoal and slate, to match a suit jacket.
export const BOTTOM_COLORS = ["#2E3A55", "#4F6E9C", "#B9A47E", "#2B2B2E", "#7C7C80", "#59613F", "#D6CCB8", "#1F2A44", "#E9E0CC", "#6B4A33", "#26304A", "#3B3D42", "#4A4F5C"] as const;

export const HAIRS = [
  "short", "side", "spiky", "curly", "afro", "buzz",
  "bob", "hime", "long", "wavy", "bun", "ponytail", "twintails",
  "upbang", "centerpart", "pompadour", "mohawk", "messy", "braid", "dreads", "combover", "none",
] as const;
export const EYES = ["round", "almond", "lashes", "sleepy", "smile"] as const;
export const BROWS = ["soft", "straight", "thick", "raised"] as const;
export const MOUTHS = ["smile", "grin", "small", "cat"] as const;
export const BEARDS = ["none", "stubble", "mustache", "goatee", "full"] as const;
export const EXTRAS = ["none", "freckles", "mole"] as const;
export const TOPS = ["tee", "shirt", "hoodie", "sweater", "border", "polo", "cardigan", "jacket", "denim", "down", "oxford", "henley", "rugby", "cable", "blazer", "leather", "bomber", "chore", "suit", "sweat", "obieprint", "dogprint", "pigprint", "turtle", "vneck", "knitvest", "flannel", "aloha", "trench", "pcoat", "track", "fleecezip", "yukata"] as const;
export const BOTTOMS = ["pants", "jeans", "shorts", "skirt", "chinos", "slim", "baggy", "slacks", "cargo", "cords", "jogger", "wide", "pleated"] as const;
export const SHOES = ["sneakers", "hightops", "boots", "loafers", "derby", "chelsea", "runner", "canvas", "geta"] as const;
/** Socks show where the trousers stop short (chinos, slim, shorts, a skirt). */
export const SOCKS = ["none", "white", "gray", "navy", "burgundy", "stripe"] as const;
export const HEIGHTS = ["short", "mid", "tall"] as const;

/* Extras. Plain round glasses are there from the start (for people who wear
   glasses); everything else here comes from the gift box. */
export const GLASSES = ["none", "round", "square", "roundglasses", "sunglasses", "heartglasses", "starglasses"] as const;
export const HATS = ["none", "cap", "knit", "ribbon", "beanie", "partyhat", "sunflower", "headphones", "chefhat", "bunny"] as const;
export const NECKS = ["none", "scarf", "necklace", "necktie", "bell"] as const;
export const WRISTS = ["none", "watch"] as const;

export type AvatarConfig = {
  skin: number;
  hair: (typeof HAIRS)[number];
  hairColor: number;
  eyes: (typeof EYES)[number];
  eyeColor: number;
  brows: (typeof BROWS)[number];
  mouth: (typeof MOUTHS)[number];
  beard: (typeof BEARDS)[number];
  extra: (typeof EXTRAS)[number];
  top: (typeof TOPS)[number];
  topColor: number;
  bottom: (typeof BOTTOMS)[number];
  bottomColor: number;
  shoes: (typeof SHOES)[number];
  height: (typeof HEIGHTS)[number];
  glasses: (typeof GLASSES)[number];
  hat: (typeof HATS)[number];
  neck: (typeof NECKS)[number];
  wrist: (typeof WRISTS)[number];
  socks: (typeof SOCKS)[number];
};

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: 1,
  hair: "short",
  hairColor: 1,
  eyes: "round",
  eyeColor: 1,
  brows: "soft",
  mouth: "smile",
  beard: "none",
  extra: "none",
  top: "tee",
  topColor: 0,
  bottom: "pants",
  bottomColor: 0,
  shoes: "sneakers",
  height: "mid",
  glasses: "none",
  hat: "none",
  neck: "none",
  wrist: "none",
  socks: "white",
};

function pickIn<T extends string>(list: readonly T[], v: unknown, fallback: T): T {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : fallback;
}
function idx(v: unknown, len: number, fallback: number): number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v < len ? v : fallback;
}

/** Whatever is in the column → a complete, valid config, or null for none. */
export function parseAvatar(raw: unknown): AvatarConfig | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const d = DEFAULT_AVATAR;
  return {
    skin: idx(r.skin, SKINS.length, d.skin),
    hair: pickIn(HAIRS, r.hair, d.hair),
    hairColor: idx(r.hairColor, HAIR_COLORS.length, d.hairColor),
    eyes: pickIn(EYES, r.eyes, d.eyes),
    eyeColor: idx(r.eyeColor, EYE_COLORS.length, d.eyeColor),
    brows: pickIn(BROWS, r.brows, d.brows),
    mouth: pickIn(MOUTHS, r.mouth, d.mouth),
    beard: pickIn(BEARDS, r.beard, d.beard),
    extra: pickIn(EXTRAS, r.extra, d.extra),
    top: pickIn(TOPS, r.top, d.top),
    topColor: idx(r.topColor, TOP_COLORS.length, d.topColor),
    bottom: pickIn(BOTTOMS, r.bottom, d.bottom),
    bottomColor: idx(r.bottomColor, BOTTOM_COLORS.length, d.bottomColor),
    shoes: pickIn(SHOES, r.shoes, d.shoes),
    height: pickIn(HEIGHTS, r.height, d.height),
    glasses: pickIn(GLASSES, r.glasses, d.glasses),
    hat: pickIn(HATS, r.hat, d.hat),
    neck: pickIn(NECKS, r.neck, d.neck),
    wrist: pickIn(WRISTS, r.wrist, d.wrist),
    socks: pickIn(SOCKS, r.socks, d.socks),
  };
}

/* ── What is earned, and what is there from the start ─────────────────────
   Skin, eyes, face, beards, and hair that is about who you are (curly, afro,
   dreads, braids, buzz, bald…) are always free: nobody should have to earn
   looking like themselves. Fashion — most clothes, shoes, accessories and a
   few playful hairstyles — comes from the gift box (lib/gifts.ts), one per
   diary. Obie's own items that a person can wear (his glasses, hats, tie,
   bell) unlock for the avatar when he gets them. */

/** The gift id that unlocks this value of this part, or null if it is free. */
export function giftIdFor(part: string, value: string): string | null {
  if (value === "none") return null;
  for (const g of GIFT_ITEMS) {
    if (g.slot === "avatar" ? g.part === part && g.value === value : g.id === value && OBIE_PARTS.includes(part)) return g.id;
  }
  return null;
}
const OBIE_PARTS = ["glasses", "hat", "neck"];
