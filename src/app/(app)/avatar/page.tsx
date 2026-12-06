import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AvatarEditor } from "@/components/AvatarEditor";
import { parseAvatar } from "@/lib/avatar";
import { giftDaysCount, giftsFor, giftsPerDay } from "@/lib/gifts";
import { getTimezoneFromCookie } from "@/lib/tz-server";

export const dynamic = "force-dynamic";

export default async function AvatarPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Its own query, reading only this column — kept apart from any select that
  // touches plan (see the note in profile/page.tsx).
  const { data } = await supabase.from("profiles").select("avatar").eq("id", user.id).maybeSingle();

  // Which gift items this learner has, worked out the same way as the wardrobe
  // (lib/gifts.ts): one per day with a diary since GIFT_START.
  const { data: rows } = await supabase.from("diary_entries").select("created_at").eq("user_id", user.id);
  // The plan, read only and on its own, for how many gifts a day (giftsPerDay).
  const { data: planRow } = await supabase.from("profiles").select("plan").eq("id", user.id).maybeSingle();
  const owned = giftsFor(
    giftDaysCount((rows ?? []) as { created_at: string | null }[], await getTimezoneFromCookie(), giftsPerDay(planRow?.plan as string | null | undefined)),
    user.id,
  ).items.map((g) => g.id);

  return <AvatarEditor userId={user.id} initial={parseAvatar(data?.avatar)} owned={owned} />;
}
