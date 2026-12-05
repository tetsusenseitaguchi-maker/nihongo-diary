import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AvatarEditor } from "@/components/AvatarEditor";
import { parseAvatar } from "@/lib/avatar";
import { giftsFor, isAfterGiftStart } from "@/lib/gifts";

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
  // (lib/gifts.ts): from how many diaries they have kept since GIFT_START.
  const { data: rows } = await supabase.from("diary_entries").select("created_at").eq("user_id", user.id);
  const owned = giftsFor((rows ?? []).filter((r) => isAfterGiftStart(r.created_at as string | null)).length).items.map((g) => g.id);

  return <AvatarEditor userId={user.id} initial={parseAvatar(data?.avatar)} owned={owned} />;
}
