import { getServerT } from "@/lib/i18n-server";
import { GuideAccordion } from "@/components/GuideAccordion";
import { ObieFront } from "@/components/ObieFront";
import { TourRestartButton } from "@/components/tour/TourRestartButton";

/**
 * How to Use. Redone 2026-12-03 for people who have just arrived:
 *  1. the tour, as the one big thing on the page, with the whole app in
 *     three pictures (write → corrected → Obie walks) so it is clear what
 *     the minute will show;
 *  2. then the features, grouped (Write / Learn / Together) instead of one
 *     list of twelve, with the beginner help (Write with Obie, themes,
 *     romaji) first.
 */
export default async function HowToUsePage() {
  const t = await getServerT();
  const flow = [
    { emoji: "✏️", key: "tour.flow.write" },
    { emoji: "✨", key: "tour.flow.correct" },
    { emoji: "🐾", key: "tour.flow.walk" },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-pine">{t("tutorial.pageTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t("tutorial.pageSubtitle")}</p>
      </header>

      {/* The tour, first and biggest. */}
      <section className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <ObieFront className="obie-act-wag h-24 w-auto shrink-0" />
          <div className="min-w-0">
            <h2 className="font-serif text-xl font-bold leading-snug text-pine">{t("tutorial.tourCard.title")}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{t("tutorial.tourCard.desc")}</p>
          </div>
        </div>
        <ol className="mt-5 grid grid-cols-3 gap-2 text-center">
          {flow.map((f, i) => (
            <li
              key={f.key}
              className="tour-flow-item relative rounded-2xl bg-mint/50 px-2 py-3"
              style={{ ["--i" as string]: String(i) }}
            >
              <span aria-hidden className="block text-2xl leading-none">{f.emoji}</span>
              <span className="mt-1.5 block text-xs font-semibold leading-tight text-pine">{t(f.key)}</span>
              {i < flow.length - 1 && (
                <span aria-hidden className="absolute -right-2 top-1/2 z-10 -translate-y-1/2 text-sm text-moss-600">→</span>
              )}
            </li>
          ))}
        </ol>
        <div className="mt-5">
          <TourRestartButton />
        </div>
      </section>

      {/* What the app is about, in two sentences. */}
      <section className="rounded-[var(--radius-card)] border border-line bg-mint/20 p-5">
        <p className="font-serif text-lg font-bold leading-snug text-pine">{t("guide.intro.p1")}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/80">{t("guide.intro.p2")}</p>
      </section>

      <GuideAccordion />

      {/* Plan note — plain text, no upgrade link or price (iOS App Store safe) */}
      <p className="pt-1 text-center text-xs text-muted">{t("guide.planNote")}</p>
    </div>
  );
}
