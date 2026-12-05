/**
 * The learner's own avatar (2026-12-05) — a small, round figure drawn in
 * Obie's style, shown wherever a learner has no profile photo (feed, comments,
 * notifications, profile). Stored as profiles.avatar (jsonb, see
 * supabase/protect-billing-and-avatar.sql), readable by everyone like the
 * rest of a public profile, written by the learner through the profile's own
 * "update your own row" policy.
 *
 * Kept deliberately small: a handful of choices per part, so building one
 * takes a minute and every combination looks finished. Glasses and other
 * extras are not here yet — they will come from Obie's gift box later.
 */

export const SKINS = ["#FCE3CF", "#F5CBA7", "#E6AF83", "#CF9466", "#AE7246", "#8C5632", "#6A3F24", "#4B2C19"] as const;
export const HAIR_COLORS = ["#2A1C15", "#4D3323", "#7B4A2A", "#B06A35", "#D8B06C", "#EDE3CF", "#9A9A9A", "#C4462B"] as const;
export const TOP_COLORS = ["#233d30", "#E0915C", "#4B7FC4", "#F3E6CF", "#6E6E73", "#E88AA6", "#5E9E7A", "#3A3F4B"] as const;

export const HAIRS = ["short", "side", "curly", "buzz", "bob", "long", "bun", "ponytail", "none"] as const;
export const EYES = ["round", "smile", "almond", "lashes"] as const;
export const BROWS = ["soft", "straight", "thick"] as const;
export const MOUTHS = ["smile", "grin", "small"] as const;
export const BEARDS = ["none", "stubble", "mustache", "full"] as const;
export const TOPS = ["tee", "hoodie", "shirt", "sweater"] as const;

export type AvatarConfig = {
  skin: number;
  hair: (typeof HAIRS)[number];
  hairColor: number;
  eyes: (typeof EYES)[number];
  brows: (typeof BROWS)[number];
  mouth: (typeof MOUTHS)[number];
  beard: (typeof BEARDS)[number];
  top: (typeof TOPS)[number];
  topColor: number;
};

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: 1,
  hair: "short",
  hairColor: 1,
  eyes: "round",
  brows: "soft",
  mouth: "smile",
  beard: "none",
  top: "tee",
  topColor: 0,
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
    brows: pickIn(BROWS, r.brows, d.brows),
    mouth: pickIn(MOUTHS, r.mouth, d.mouth),
    beard: pickIn(BEARDS, r.beard, d.beard),
    top: pickIn(TOPS, r.top, d.top),
    topColor: idx(r.topColor, TOP_COLORS.length, d.topColor),
  };
}
