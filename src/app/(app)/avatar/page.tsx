import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AvatarEditor } from "@/components/AvatarEditor";
import { parseAvatar } from "@/lib/avatar";
import { ownedGifts } from "@/lib/gift-store";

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

  // Which gift items this learner has: worked out from their diaries and
  // kept once given (lib/gift-store.ts).
  const owned = (await ownedGifts(supabase, user.id)).items.map((g) => g.id);

  return <AvatarEditor userId={user.id} initial={parseAvatar(data?.avatar)} owned={owned} />;
}
