import { Furigana } from "@/components/Furigana";
import { OBIE_CARDS, collectionFrom } from "@/lib/obie-cards";

/**
 * オビ図鑑 — every card from Obie's gift box, on the stamp book page.
 *
 * Worked out from the learner's diary ids (lib/obie-cards.ts): one card per
 * diary, the same card for the same diary everywhere. Cards not found yet are
 * a shadow and ？？？ — something to look forward to, the same way the stamps
 * past the next place are silhouettes. Server-rendered, read only.
 */
export function ObieZukan({ diaryIds, t }: { diaryIds: string[]; t: (k: string, v?: Record<string, string | number>) => string }) {
  const owned = collectionFrom(diaryIds);
  const found = OBIE_CARDS.filter((c) => owned.has(c.id)).length;
  return (
    <section id="zukan" aria-label={t("zukan.title")} className="scroll-mt-20 rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-7">
      <h2 className="font-serif text-xl font-bold text-pine">
        <Furigana text="オビ図鑑(ずかん)" />
      </h2>
      <p className="mt-1 text-sm text-ink/70">{t("zukan.subtitle", { n: found, total: OBIE_CARDS.length })}</p>
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {OBIE_CARDS.map((c) => {
          const n = owned.get(c.id) ?? 0;
          return (
            <li key={c.id} className={`relative flex flex-col items-center rounded-xl border p-2 text-center ${n ? "border-line bg-cream" : "border-dashed border-line/80"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt="" className={`h-16 w-16 object-contain ${n ? "" : "opacity-15 brightness-0"}`} />
              {n ? (
                <>
                  <p className="mt-1 font-jp text-xs font-semibold leading-snug text-ink">
                    <Furigana text={c.jp} />
                  </p>
                  {c.rarity !== "common" && (
                    <span className={`mt-0.5 rounded-full px-1.5 text-[10px] font-bold ${c.rarity === "special" ? "bg-pine text-cream" : "bg-apricot/20 text-[#9a5428]"}`}>
                      {t(`gift.rarity.${c.rarity}`)}
                    </span>
                  )}
                  {n > 1 && <span className="absolute right-1.5 top-1 text-[10px] font-bold text-muted">×{n}</span>}
                </>
              ) : (
                <p className="mt-1 font-jp text-xs font-semibold text-muted">？？？</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
