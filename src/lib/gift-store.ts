import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { GIFT_ITEMS, giftDaysCount, giftsFor, giftsPerDay, type GiftItem } from "@/lib/gifts";
import { getTimezoneFromCookie } from "@/lib/tz-server";

/**
 * Gifts, kept. Server only.
 *
 * lib/gifts.ts works out what someone has from their diaries. That count can
 * go down — a plan change (2 a day → 1), a deleted diary, another time zone,
 * items added to GIFT_ITEMS reshuffling the order — and a gift they already
 * wore would vanish. So every gift is written to gift_unlocks
 * (supabase/gift-unlocks.sql) the first time a page sees it, and what they own
 * is the stored set plus anything new. A gift is never taken back.
 *
 * Writes go through the service role: learners can read their own rows but
 * cannot add any. The plan is only read, for giftsPerDay.
 */
export async function ownedGifts(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ items: GiftItem[]; treats: number }> {
  const [{ data: rows }, { data: planRow }, tz] = await Promise.all([
    supabase.from("diary_entries").select("created_at").eq("user_id", userId),
    // Its own select, plan only — kept apart from other columns (see profile/page.tsx).
    supabase.from("profiles").select("plan").eq("id", userId).maybeSingle(),
    getTimezoneFromCookie(),
  ]);
  const computed = giftsFor(
    giftDaysCount((rows ?? []) as { created_at: string | null }[], tz, giftsPerDay(planRow?.plan as string | null | undefined)),
    userId,
  );

  // If the table is missing or the write fails, fall back to the count alone —
  // never worse than before.
  try {
    const { data: stored, error } = await supabase.from("gift_unlocks").select("gift_id").eq("user_id", userId);
    if (error) return computed;
    const have = new Set((stored ?? []).map((r) => r.gift_id as string));
    const fresh = computed.items.filter((g) => !have.has(g.id));
    if (fresh.length) {
      await createAdminClient()
        .from("gift_unlocks")
        .upsert(fresh.map((g) => ({ user_id: userId, gift_id: g.id })), { onConflict: "user_id,gift_id", ignoreDuplicates: true });
    }
    const computedIds = new Set(computed.items.map((g) => g.id));
    // Order: as they came, then any kept ones the count no longer reaches.
    const kept = GIFT_ITEMS.filter((g) => have.has(g.id) && !computedIds.has(g.id));
    return { items: [...computed.items, ...kept], treats: computed.treats };
  } catch {
    return computed;
  }
}
