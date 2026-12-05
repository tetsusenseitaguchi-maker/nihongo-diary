/**
 * What Obie's gift box gives (from 2026-12-05): things for him to wear.
 *
 * One new item per diary, in this fixed order — so nobody gets the same item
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
 * Before GIFT_START the gift was a card (lib/obie-cards.ts). Those cards stay
 * in the オビ図鑑 as they were; no diary after it gives a card.
 */
import type { Rarity } from "@/lib/obie-cards";

export const GIFT_START = "2026-12-05T13:30:00Z";

export type GiftSlot = "outfit" | "face";

export type GiftItem = { id: string; slot: GiftSlot; rarity: Rarity };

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
];

export function isAfterGiftStart(createdAt: string | null | undefined): boolean {
  return !!createdAt && createdAt >= GIFT_START;
}

/** The gift for the n-th diary since GIFT_START (0-based). */
export function giftAt(n: number): GiftItem | "treat" {
  return n < GIFT_ITEMS.length ? GIFT_ITEMS[n] : "treat";
}

/** Items owned and treats earned, from the number of diaries since GIFT_START. */
export function giftsFor(countSinceStart: number): { items: GiftItem[]; treats: number } {
  return {
    items: GIFT_ITEMS.slice(0, countSinceStart),
    treats: Math.max(0, countSinceStart - GIFT_ITEMS.length),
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

/**
 * Which gift a diary brought: its place among the learner's diaries since
 * GIFT_START, oldest first. -1 for a diary from before the switch (it brought
 * a card then, and nothing now). Used by the complete card, so the item it
 * shows is the same one the server counts as owned.
 */
export function giftIndexOf(
  rows: { id: string; created_at: string | null }[],
  diaryId: string,
): number {
  const self = rows.find((r) => r.id === diaryId);
  // Just saved and not in the list yet: it is the newest.
  const at = self?.created_at ?? new Date().toISOString();
  if (!isAfterGiftStart(at)) return -1;
  return rows.filter((r) => r.id !== diaryId && isAfterGiftStart(r.created_at) && (r.created_at as string) < at).length;
}
