/**
 * What Obie's gift box gives (from 2026-12-05): things for him to wear.
 *
 * One new item a day (the first diary of the day — see "One gift a day"
 * below), in this fixed order — so nobody gets the same item
 * twice until they have all of them, and the box keeps meaning something for
 * someone who writes every day. After the last item, each gift is a treat
 * (おやつ) for Obie; adding new items to the end of the list later turns the
 * next gifts back into items, for everyone, without touching anyone's past.
 *
 * Nothing is stored. Who owns what is worked out from how many diaries the
 * learner has kept since GIFT_START (diary_entries.created_at), the same way
 * the walk works from the diary count. Deleting a diary moves the count back
 * one, which is fine: the item comes back with the next diary.
 *
 * From 2026-12-06 the list goes on with things for the learner's own avatar
 * (slot "avatar"): clothes, shoes, accessories and a few playful hairstyles.
 *
 * Before GIFT_START the gift was a card (lib/obie-cards.ts). Those cards stay
 * in the オビ図鑑 as they were; no diary after it gives a card.
 */
import type { Rarity } from "@/lib/obie-cards";
import { normalizePlan } from "@/lib/plans";

export const GIFT_START = "2026-12-05T13:30:00Z";

export type GiftSlot = "outfit" | "face" | "avatar";

/**
 * outfit / face: something for Obie (lib/wardrobe.ts), which the learner's
 * avatar can wear too where it has a place for it (lib/avatar.ts).
 * avatar: something only for the learner's avatar — `part` is the field of
 * AvatarConfig it sets and `value` what it sets it to.
 */
export type GiftItem = { id: string; slot: GiftSlot; rarity: Rarity; part?: string; value?: string };

const av = (part: string, value: string, rarity: Rarity): GiftItem => ({ id: `av-${value}`, slot: "avatar", rarity, part, value });

/** The order they come in. Append only — never reorder or remove. */
export const GIFT_ITEMS: GiftItem[] = [
  { id: "ribbon", slot: "outfit", rarity: "common" },
  { id: "roundglasses", slot: "face", rarity: "common" },
  { id: "beanie", slot: "outfit", rarity: "common" },
  { id: "bell", slot: "outfit", rarity: "common" },
  { id: "partyhat", slot: "outfit", rarity: "rare" },
  { id: "necktie", slot: "outfit", rarity: "common" },
  { id: "sunglasses", slot: "face", rarity: "rare" },
  { id: "sunflower", slot: "outfit", rarity: "rare" },
  { id: "headphones", slot: "outfit", rarity: "rare" },
  { id: "chefhat", slot: "outfit", rarity: "rare" },
  { id: "heartglasses", slot: "face", rarity: "special" },
  { id: "bunny", slot: "outfit", rarity: "special" },
  { id: "starglasses", slot: "face", rarity: "special" },
  // 2026-12-06: after Obie's things, things for your own avatar.
  av("top", "border", "common"),
  av("hat", "cap", "common"),
  av("hair", "centerpart", "common"),
  av("bottom", "jeans", "common"),
  av("neck", "scarf", "common"),
  av("shoes", "hightops", "rare"),
  av("top", "polo", "common"),
  av("hat", "knit", "common"),
  av("hair", "upbang", "rare"),
  av("neck", "necklace", "rare"),
  av("top", "denim", "rare"),
  av("glasses", "square", "common"),
  av("shoes", "boots", "rare"),
  av("hair", "messy", "common"),
  av("wrist", "watch", "special"),
  av("top", "cardigan", "common"),
  av("hair", "pompadour", "rare"),
  av("top", "down", "special"),
  av("shoes", "loafers", "rare"),
  av("hair", "twintails", "common"),
  av("top", "jacket", "rare"),
  av("hair", "spiky", "common"),
  av("hair", "hime", "rare"),
  av("hair", "wavy", "common"),
  av("hair", "mohawk", "special"),
  av("hair", "bun", "common"),
  av("hair", "combover", "special"),
  // 2026-12-14: a proper wardrobe — classic, grown-up clothes. These join the
  // order only after the first GIFT_ORDER_KEEP places (see giftOrder), so no
  // one's earlier gifts change.
  av("top", "henley", "common"),
  av("bottom", "baggy", "common"),
  av("shoes", "derby", "rare"),
  av("top", "rugby", "common"),
  av("socks", "stripe", "common"),
  av("top", "cable", "rare"),
  av("top", "bomber", "rare"),
  av("shoes", "chelsea", "rare"),
  av("top", "chore", "common"),
  av("socks", "burgundy", "common"),
  av("top", "blazer", "special"),
  av("top", "leather", "special"),
  av("top", "suit", "special"),
  av("top", "dogprint", "rare"),
  av("top", "pigprint", "rare"),
  av("top", "obieprint", "special"),
  // 2026-12-14, second wardrobe: more everyday clothes, and a yukata with geta.
  // Woven in only after the first GIFT_ORDER_KEEP_V3 places (see giftOrder).
  av("top", "turtle", "common"),
  av("bottom", "cargo", "common"),
  av("shoes", "runner", "common"),
  av("top", "flannel", "common"),
  av("bottom", "jogger", "common"),
  av("top", "vneck", "common"),
  av("shoes", "canvas", "common"),
  av("bottom", "cords", "rare"),
  av("top", "knitvest", "rare"),
  av("top", "fleecezip", "common"),
  av("bottom", "wide", "rare"),
  av("top", "aloha", "rare"),
  av("top", "track", "rare"),
  av("bottom", "pleated", "rare"),
  av("top", "trench", "special"),
  av("top", "pcoat", "special"),
  av("top", "yukata", "special"),
  av("shoes", "geta", "special"),
];

/** How many items were in the list before the 2026-12-14 wardrobe. */
const GIFT_V1 = 40;
/** Places at the start of everyone's order that stay exactly as they were. */
const GIFT_ORDER_KEEP = 24;
/** How many items were in the list before the second 2026-12-14 wardrobe. */
const GIFT_V2 = 56;
/** Places that stay exactly as they were when that wardrobe was added. Gifts
 *  began 2026-12-05 at up to two a day, so no one is near this yet. */
const GIFT_ORDER_KEEP_V3 = 30;

/** The i18n key for a gift's name. */
export function giftNameKey(g: GiftItem): string {
  if (g.slot === "face") return `wardrobe.face.${g.id}`;
  if (g.slot === "outfit") return `wardrobe.item.${g.id}`;
  return `avatar.item.${g.value}`;
}

export function isAfterGiftStart(createdAt: string | null | undefined): boolean {
  return !!createdAt && createdAt >= GIFT_START;
}

/** The gift for the n-th diary since GIFT_START (0-based). */
/* ── Each learner's own order (2026-12-07) ──────────────────────────────────
   The box no longer hands everyone the same list in the same order (which
   put glasses on several early days running). Each learner gets their own
   shuffle of GIFT_ITEMS, seeded by their user id — so it is fixed for them
   and the server and the complete card agree without storing anything:
     · no two gifts in a row of the same kind (glasses, hat, top, hair…)
     · nothing "special" in the first five
   GIFT_ITEMS stays append-only: a new item joins everyone's order at the end. */

/** What kind of thing a gift is, so two of a kind don't come back to back.
 *  Also the hint for the next one in the wardrobe (gift.kind.*). */
export function kindOf(g: GiftItem): string {
  if (g.slot === "face") return "glasses";
  if (g.slot === "avatar") return g.part ?? "avatar";
  return ["bell", "necktie"].includes(g.id) ? "neck" : "hat";
}

function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const orderCache = new Map<string, GiftItem[]>();

/** This learner's gift order. */
export function giftOrder(userId: string): GiftItem[] {
  const hit = orderCache.get(userId);
  if (hit) return hit;
  // The first list is shuffled exactly as it always was (same seed, same
  // steps), so gifts people already have keep their place.
  const first = arrange(GIFT_ITEMS.slice(0, GIFT_V1), seeded(userId));
  // Items added later are shuffled on their own and woven in after the first
  // GIFT_ORDER_KEEP places, one every other gift.
  const later = arrange(GIFT_ITEMS.slice(GIFT_V1, GIFT_V2), seeded(`${userId}:v2`));
  const base = first.slice(0, GIFT_ORDER_KEEP);
  const rest = first.slice(GIFT_ORDER_KEEP);
  while (rest.length || later.length) {
    if (later.length) base.push(later.shift()!);
    if (rest.length) base.push(rest.shift()!);
  }
  // The third set, the same way: its own shuffle, woven in every other gift
  // after GIFT_ORDER_KEEP_V3, so everything before that stays put.
  const third = arrange(GIFT_ITEMS.slice(GIFT_V2), seeded(`${userId}:v3`));
  const out = base.slice(0, GIFT_ORDER_KEEP_V3);
  const tail = base.slice(GIFT_ORDER_KEEP_V3);
  while (tail.length || third.length) {
    if (third.length) out.push(third.shift()!);
    if (tail.length) out.push(tail.shift()!);
  }
  orderCache.set(userId, out);
  return out;
}

/** Shuffle, then spread so no two of a kind come back to back and nothing
 *  special comes in the first five. */
function arrange(items: GiftItem[], rand: () => number): GiftItem[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const out: GiftItem[] = [];
  while (pool.length) {
    const last = out.length ? kindOf(out[out.length - 1]) : "";
    const early = out.length < 5;
    let k = pool.findIndex((g) => kindOf(g) !== last && !(early && g.rarity === "special"));
    if (k < 0) k = pool.findIndex((g) => kindOf(g) !== last);
    if (k < 0) k = 0;
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}

export function giftAt(n: number, userId: string): GiftItem | "treat" {
  const order = giftOrder(userId);
  return n < order.length ? order[n] : "treat";
}

/** Items owned and treats earned, from how many gifts have come. */
export function giftsFor(countSinceStart: number, userId: string): { items: GiftItem[]; treats: number } {
  const order = giftOrder(userId);
  return {
    items: order.slice(0, countSinceStart),
    treats: Math.max(0, countSinceStart - order.length),
  };
}

/* ── Owned on this device, as soon as it is unwrapped ───────────────────────
   The wardrobe works ownership out on the server from the diary count, but a
   page rendered before the gift was opened (going back to it, or one kept by
   the app) does not know yet. So the moment a gift is unwrapped it is also
   written here, and the wardrobe shows the union of the two. Only ever adds;
   the server count stays the source of truth on a new device. */
const OWNED_KEY = "nd_gifts_owned";

export function readOwnedGifts(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(OWNED_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function addOwnedGift(id: string): void {
  try {
    const ids = new Set(readOwnedGifts());
    ids.add(id);
    window.localStorage.setItem(OWNED_KEY, JSON.stringify([...ids]));
  } catch {
    // Blocked storage: the server count still shows it on the next load.
  }
}

/* ── One gift a day (2026-12-06) ────────────────────────────────────────────
   The box comes with the first diary of each day (the first two for a paying
   learner — giftsPerDay), not with every diary — so
   writing five in an afternoon does not empty the list. "Day" is the day the
   diary was actually written (created_at) in the learner's time zone, not its
   diary_date, which can be set to a past day. */

/** The local calendar day (YYYY-MM-DD) a timestamp falls on in `tz`. */
export function giftDayOf(createdAt: string, tz: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(createdAt));
  } catch {
    return createdAt.slice(0, 10);
  }
}

/**
 * Gifts per day: one, or two for a paying learner (Plus / Pro / Teacher) —
 * their first two diaries of a day each bring one. Reads the plan only (via
 * normalizePlan); nothing about plans or billing is decided here.
 */
export function giftsPerDay(plan: string | null | undefined): number {
  return normalizePlan(plan) === "free" ? 1 : 2;
}

/** Diaries since GIFT_START grouped by the day they were written, in order. */
function byDay(rows: { created_at: string | null }[], tz: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const r of rows) {
    if (!isAfterGiftStart(r.created_at)) continue;
    const d = giftDayOf(r.created_at as string, tz);
    m.set(d, (m.get(d) ?? 0) + 1);
  }
  return m;
}

/** How many gifts have come: per day with a diary since GIFT_START, up to `perDay`. */
export function giftDaysCount(rows: { created_at: string | null }[], tz: string, perDay = 1): number {
  let n = 0;
  for (const c of byDay(rows, tz).values()) n += Math.min(c, perDay);
  return n;
}

/**
 * Which gift a diary brought: -1 if none (written before GIFT_START, or the
 * day's gifts were already given to earlier diaries); otherwise how many
 * gifts came before it. Used by the complete card, so the item it shows is
 * the same one the server counts as owned.
 */
export function giftIndexOf(rows: { id: string; created_at: string | null }[], diaryId: string, tz: string, perDay = 1): number {
  const self = rows.find((r) => r.id === diaryId);
  // Just saved and not in the list yet: it is the newest.
  const at = self?.created_at ?? new Date().toISOString();
  if (!isAfterGiftStart(at)) return -1;
  const day = giftDayOf(at, tz);
  const earlier = rows.filter((r) => r.id !== diaryId && isAfterGiftStart(r.created_at) && (r.created_at as string) < at);
  const counts = byDay(earlier, tz);
  if ((counts.get(day) ?? 0) >= perDay) return -1;
  let n = 0;
  for (const c of counts.values()) n += Math.min(c, perDay);
  return n;
}
