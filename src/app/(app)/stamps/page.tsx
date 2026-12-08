import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Furigana } from "@/components/Furigana";
import { ObieFront } from "@/components/ObieFront";
import { Wardrobe } from "@/components/Wardrobe";
import { ownedGifts } from "@/lib/gift-store";
import { GIFT_ITEMS, giftOrder, kindOf } from "@/lib/gifts";
import { DESTINATIONS } from "@/lib/walk";
import { walkArtFor } from "@/lib/walk-art";
import { getLocaleFromCookie, getServerT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

/**
 * 旅のスタンプ帳 — every place on Obie's walk as a stamp.
 *
 * Reached places are stamped in ink with the day the learner got there (the
 * date of the diary that took them there). The next place is a dashed outline
 * with its name and how many diaries are left. Everything past that is a
 * silhouette marked ？？？ — something to find, not a list to work through.
 *
 * Same count as the walk on the home screen: diaries written in total, never
 * the streak. Read only; nothing here writes.
 */
export default async function StampsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("diary_entries")
    .select("id, diary_date, created_at")
    .eq("user_id", user.id)
    .order("diary_date", { ascending: true })
    .order("created_at", { ascending: true });
  const dates = (data ?? []).map((r) => r.diary_date as string);
  const total = dates.length;
  // Obie's gift box: wearable items, one per diary since the switch
  // (lib/gifts.ts). The オビ図鑑 of cards was retired 2026-12-05 — too much
  // on one page.
  // Kept once given (lib/gift-store.ts), so a plan change or a deleted diary
  // never takes one back.
  const { items: giftItems, treats } = await ownedGifts(supabase, user.id);
  // How far through the gift box, and a hint at what kind of thing is next
  // (never which one).
  const ownedIds = new Set(giftItems.map((g) => g.id));
  const nextGift = giftOrder(user.id).find((g) => !ownedIds.has(g.id));

  const t = await getServerT();
  const locale = await getLocaleFromCookie();
  const reachedCount = DESTINATIONS.filter((d) => d.at <= total).length;
  const nextIndex = DESTINATIONS.findIndex((d) => d.at > total);

  const fmt = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <Link href="/dashboard" className="text-sm font-medium text-muted hover:text-pine">
            ← {t("stamps.back")}
          </Link>
          <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-pine">
            <Furigana text="旅(たび)のスタンプ帳(ちょう)" />
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            {t("stamps.subtitle", { n: reachedCount, total: DESTINATIONS.length })}
          </p>
        </div>
        <ObieFront className="obie-act-wag h-20 w-auto shrink-0" />
      </header>

      <ol className="stamp-book grid grid-cols-2 gap-x-4 gap-y-7 rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:grid-cols-3 sm:p-7 lg:grid-cols-4">
        {DESTINATIONS.map((d, i) => {
          const art = walkArtFor(d.slug);
          const reached = d.at <= total;
          const isNext = i === nextIndex;
          // A small fixed tilt per stamp, so the page looks pressed by hand.
          const tilt = ((i * 37) % 13) - 6;
          return (
            <li key={d.slug} className="flex flex-col items-center text-center">
              <div
                className={`stamp relative grid h-28 w-28 place-items-center rounded-full ${
                  reached ? "stamp-inked" : isNext ? "stamp-next" : "stamp-secret"
                }`}
                style={{ ["--tilt" as string]: `${tilt}deg`, ["--i" as string]: String(i) }}
              >
                {art ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={art} alt="" className="stamp-art h-16 w-16 object-contain" />
                ) : (
                  <span className="text-3xl">📍</span>
                )}
                {reached && (
                  <span className="stamp-count absolute -bottom-1 rounded-full bg-[#b8452f] px-2 py-0.5 text-[11px] font-bold text-white">
                    {d.at}
                  </span>
                )}
              </div>
              <div className="mt-3 min-h-[3rem]">
                {reached || isNext ? (
                  <p className="font-jp text-sm font-semibold leading-snug text-ink">
                    <Furigana text={d.name} />
                  </p>
                ) : (
                  <p className="font-jp text-sm font-semibold text-muted">？？？</p>
                )}
                <p className="mt-0.5 text-xs text-muted">
                  {reached
                    ? fmt(dates[d.at - 1])
                    : isNext
                      ? t(d.at - total === 1 ? "stamps.leftOne" : "stamps.left", { n: d.at - total })
                      : t("stamps.secret")}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Outfits unlocked by the places on the walk, and things from Obie's
          gift box (lib/gifts.ts). */}
      <Wardrobe
        total={total}
        gifts={giftItems.map((g) => g.id)}
        treats={treats}
        collected={ownedIds.size}
        giftTotal={GIFT_ITEMS.length}
        nextKind={nextGift ? kindOf(nextGift) : null}
      />

    </div>
  );
}
