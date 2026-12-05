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
