import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ownedGifts } from "@/lib/gift-store";

export const runtime = "nodejs";

// POST (no body) → { ok: true, count }
//
// Called the moment a gift is unwrapped, so it is kept right away — before a
// plan change or a deleted diary could lower the count. Takes nothing from the
// client: the server works out which gifts this learner has from their own
// diaries (lib/gift-store.ts), the same as the wardrobe does.
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { items } = await ownedGifts(supabase, user.id);
  return NextResponse.json({ ok: true, count: items.length });
}
