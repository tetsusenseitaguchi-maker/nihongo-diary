import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Avatar } from "@/components/ObiePhoto";
import { ObieFront } from "@/components/ObieFront";
import { ObieRig } from "@/components/ObieRig";
import { Card } from "@/components/ui";
import { Icon, renderIcon } from "@/components/icons";
import { PublicLangSwitcher } from "@/components/PublicLangSwitcher";
import { NativeGate } from "@/components/NativeGate";
import { Reveal, RevealGroup } from "@/components/Reveal";
import { isProEnabled } from "@/lib/plan-visibility";
import { type Locale } from "@/lib/i18n";

type T = (key: string, params?: Record<string, string | number>) => string;

export function LandingPageNew({
  t,
  locale,
  isNative = false,
}: {
  t: T;
  locale: Locale;
  /** True when served to the native iOS shell (detected server-side via UA).
   *  The pricing section is then never rendered — external USD prices and
   *  Stripe checkout links must not reach the native app (Guideline 3.1.2).
   *  In practice middleware.ts already redirects native away from "/" before
   *  this renders; this is a defense-in-depth server-side skip on top of that
   *  and the client-side <NativeGate/> below. */
  isNative?: boolean;
}) {
  /** Three, and they are the three the diary loop is made of: write and it is
   *  corrected (f1), other learners are doing it too (f3), what you got wrong
   *  comes back (f4). The page used to carry ten — two large and eight in a
   *  compact list — which asked the reader to weigh Weekly report against Vocab
   *  notebook at the exact moment they only need to know what the app is. The
   *  other seven are not sold here; they are found in the product. */
  const features: Array<{ icon: string; title: string; body: string }> = [
    { icon: "sparkle", title: t("lp.features.f1.title"), body: t("lp.features.f1.body") },
    { icon: "feed",    title: t("lp.features.f3.title"), body: t("lp.features.f3.body") },
    { icon: "history", title: t("lp.features.f4.title"), body: t("lp.features.f4.body") },
  ];

  const steps = [
    t("lp.steps.s1"),
    t("lp.steps.s2"),
    t("lp.steps.s3"),
  ];

  /* Initials, not portraits. These three quotes carry real first names, and
     what sat here was Obie — the app's own mascot, cropped to a circle in the
     place a face goes. Nothing labelled it as a mascot, so it read as a
     photograph of Simone, of Matthew, of Jamie. That is a claim the page has
     no business making, and it is not fixed by finding better artwork: the
     honest answer is to stop implying a photograph exists. Avatar is the same
     initials circle the app already shows for a learner with no picture.
     Two letters, matching how (app)/layout.tsx derives them, so a learner who
     has seen their own avatar recognises the shape. */
  const testimonials = [
    { body: t("lp.testimonials.t1.body"), name: t("lp.testimonials.t1.name"), flag: "🇩🇪", status: t("lp.testimonials.t1.status") },
    { body: t("lp.testimonials.t2.body"), name: t("lp.testimonials.t2.name"), flag: "🇺🇸", status: t("lp.testimonials.t2.status") },
    { body: t("lp.testimonials.t3.body"), name: t("lp.testimonials.t3.name"), flag: "🇺🇸", status: t("lp.testimonials.t3.status") },
  ];

  const teacherBody = [
    t("lp.teacher.body1"),
    t("lp.teacher.body2"),
    t("lp.teacher.body3"),
    t("lp.teacher.body4"),
  ];

  return (
    <div className="min-h-screen bg-cream" lang={locale}>

      {/* ── NAV ─────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <PublicLangSwitcher currentLocale={locale} />
            <Link
              href="/login"
              className="hidden rounded-full px-4 py-2 text-sm font-semibold text-pine hover:bg-mint sm:inline-block"
            >
              {t("lp.nav.login")}
            </Link>
            {/* Nav CTA, not the hero CTA — it gets a shorter string of its own.
                At 375px the header row has 343px of usable width, and the logo
                (119px) + language switcher (129px) + gap leave the button just
                55px of text. The hero's "Start writing — free" needs 131px, so
                it used to shrink to min-content and wrap onto three lines
                inside a fixed h-9 (36px) box: 48px of text in a 36px pill, the
                first and last line clipped above and below. Hence three guards
                that have to hold together — a short verb-only string, nowrap +
                shrink-0 so it can never wrap again, and min-h in place of the
                fixed height so a long future translation grows the pill instead
                of spilling out of it. "free" lives in the hero CTA and the
                microcopy below it, both above the fold at 375px. */}
            <Link
              href="/signup"
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-pine px-3 py-2 text-sm font-semibold text-cream transition hover:bg-pine/90 sm:px-4"
            >
              {t("lp.nav.ctaShort")}
            </Link>
          </div>
        </div>
      </header>

      {/* ── 1. HERO ─────────────────────────────────────── */}
      {/* One sentence of headline and one of explanation. The second half of
          the old two-sentence h1 named the two problems the next section
          names again, so it is said once, there. */}
      <section className="relative overflow-hidden bg-cream">
        <div className="genkou absolute inset-0 opacity-30" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-24">
          <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h1 className="lp-head max-w-xl font-serif text-[2.1rem] font-extrabold leading-[1.12] tracking-tight text-pine sm:text-5xl lg:text-[3.4rem]">
                {t("lp.hero.h1a")}
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/70">
                {t("lp.hero.subhead")}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-pine px-7 text-base font-bold text-cream shadow-lift transition hover:bg-pine/90 active:scale-[0.97]"
                >
                  {t("lp.hero.cta")} <Icon.arrow className="h-5 w-5" />
                </Link>
                <p className="text-sm font-medium text-pine/75">{t("lp.hero.reassure")}</p>
              </div>
              <p className="mt-3 text-sm text-muted">{t("lp.hero.microcopy")}</p>
            </div>
            <div className="mx-auto w-full max-w-sm lg:max-w-md">
              <DiaryCard t={t} />
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. THE PROBLEM ──────────────────────────────── */}
      {/* The question, the two things that stop people side by side, and the
          one line that names it. The lead-in and turn paragraphs are gone:
          the two items already say it in the reader's own words. */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <RevealGroup className="max-w-4xl">
          <h2 className="lp-head max-w-3xl font-serif text-3xl font-extrabold leading-snug tracking-tight text-pine sm:text-4xl">
            {t("lp.problem.h2")}
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[t("lp.problem.bullet1"), t("lp.problem.bullet2")].map((bullet, i) => (
              <li key={i} className="rounded-2xl bg-sand/60 px-5 py-4 text-[15px] leading-relaxed text-ink/80">
                {bullet.replace(/^\d\.\s*/, "")}
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-3xl text-lg font-semibold leading-relaxed text-pine">
            {t("lp.problem.body3")}
          </p>
        </RevealGroup>
      </section>

      {/* ── 3. HOW IT WORKS ─────────────────────────────── */}
      {/* The page's one moving picture: Obie walking the road the app is
          built around (each diary moves him a step in the product). Still
          under reduced motion. */}
      <section className="bg-sand/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal as="h2" className="lp-head max-w-2xl font-serif text-3xl font-extrabold tracking-tight text-pine sm:text-4xl">
            {t("lp.steps.h2")}
          </Reveal>

          <div className="relative mt-10 h-36 overflow-hidden" aria-hidden>
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/walk/genkan.svg" alt="" className="absolute bottom-6 left-[4%] h-16 w-auto" />
            <img src="/walk/nara.svg" alt="" className="absolute bottom-6 left-[38%] hidden h-16 w-auto sm:block" />
            <img src="/walk/senbontorii.svg" alt="" className="absolute bottom-6 left-[62%] hidden h-16 w-auto md:block" />
            <img src="/walk/fuji.svg" alt="" className="absolute bottom-6 right-[3%] h-24 w-auto" />
            {/* eslint-enable @next/next/no-img-element */}
            <div className="absolute inset-x-0 bottom-5 border-t-2 border-dashed border-pine/25" />
            <div className="lp-road-walker absolute bottom-5">
              <ObieRig className="obie-rig-walk-loop block w-20" />
            </div>
          </div>

          <RevealGroup className="mt-6 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={i} className="flex gap-4 md:block">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pine font-serif text-base font-bold text-cream">
                  {i + 1}
                </span>
                <p className="text-[15px] leading-relaxed text-ink/80 md:mt-4">{s}</p>
              </div>
            ))}
          </RevealGroup>
          <Reveal as="p" className="mt-10 font-semibold text-pine">
            {t("lp.steps.closing")}
          </Reveal>
        </div>
      </section>

      {/* ── 4. FEATURES ─────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal as="h2" className="lp-head max-w-2xl font-serif text-3xl font-extrabold tracking-tight text-pine sm:text-4xl">
          {t("lp.features.h2")}
        </Reveal>
        <RevealGroup className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {features.map((f) => (
            <div key={f.title} className="border-t-2 border-pine/15 pt-5">
              <span className="text-moss-600">{renderIcon(f.icon, "h-6 w-6")}</span>
              <h3 className="mt-3 font-serif text-xl font-bold text-pine">{f.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{f.body}</p>
            </div>
          ))}
        </RevealGroup>
      </section>

      {/* ── 5. TESTIMONIALS ─────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal as="h2" className="lp-head max-w-2xl font-serif text-3xl font-extrabold tracking-tight text-pine sm:text-4xl">
          {t("lp.testimonials.h2")}
        </Reveal>
        <RevealGroup className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {testimonials.map((te, i) => (
            <figure key={i} className="flex flex-col">
              {/* Quote */}
              <p className="flex-1 font-serif text-lg leading-relaxed text-ink/85">
                &ldquo;{te.body}&rdquo;
              </p>
              {/* Attribution */}
              <div className="mt-5 flex items-center gap-3">
                {/* No ring: it was there to separate a photograph from the
                    card, and Avatar is already a filled mint circle. */}
                <Avatar initials={te.name.slice(0, 2).toUpperCase()} size={40} />
                <div>
                  <p className="text-sm font-semibold text-pine">
                    {te.name} <span className="ml-0.5">{te.flag}</span>
                  </p>
                  <p className="text-xs text-muted">{te.status}</p>
                </div>
              </div>
            </figure>
          ))}
        </RevealGroup>
      </section>

      {/* ── 6. MEET YOUR TEACHER ────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <RevealGroup className="grid items-start gap-10 md:grid-cols-[260px_1fr] lg:gap-16">
          <div className="mx-auto flex w-full max-w-[260px] flex-col gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
              <Image
                src="/tetsu-sensei.webp"
                alt="Tetsu Sensei, Japanese teacher in Sapporo"
                fill
                className="object-cover"
                sizes="260px"
              />
            </div>
            <p className="text-center text-sm font-semibold text-pine">{t("lp.teacher.name")}</p>
            <Link
              href="https://youtube.com/@tetsusenseidesuyo"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full rounded-xl border border-moss/30 bg-mint/20 px-4 py-2.5 text-center text-sm font-semibold text-pine transition hover:bg-mint/50"
            >
              {t("lp.teacher.cta")}
            </Link>
          </div>
          <div className="max-w-[62ch] space-y-5">
            {teacherBody.map((para, i) => (
              <p key={i} className={i === 0 ? "font-serif text-2xl font-bold leading-snug text-pine" : "text-[17px] leading-relaxed text-ink/80"}>
                {para}
              </p>
            ))}
          </div>
        </RevealGroup>
      </section>

      {/* ── 7. PRICING ──────────────────────────────────── */}
      {/* Hidden inside the native iOS shell: shows hardcoded USD prices and
          links to the Stripe checkout flow (App Store Guideline 3.1.2).
          Two layers: `isNative` skips rendering it server-side (never sent to
          the native app), and <NativeGate/> removes it on client hydration for
          requests where the native UA is absent. */}
      {!isNative && (
      <NativeGate>
      <section className="bg-sand/30">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal as="h2" className="lp-head mx-auto max-w-2xl text-center font-serif text-3xl font-extrabold tracking-tight text-pine sm:text-4xl">
            {t("lp.pricing.h2")}
          </Reveal>
          <RevealGroup className="mt-10 grid gap-5 sm:grid-cols-3">
            <PricingCard
              name={t("lp.pricing.free.name")}
              price={t("lp.pricing.free.price")}
              cadence=""
              tagline={t("lp.pricing.free.tagline")}
              features={[
                t("lp.pricing.free.f1"),
                t("lp.pricing.free.f2"),
                t("lp.pricing.free.f3"),
                t("lp.pricing.free.f4"),
              ]}
              cta={t("lp.pricing.free.cta")}
              ctaHref="/signup"
              highlight={false}
            />
            <PricingCard
              name={t("lp.pricing.plus.name")}
              price={t("lp.pricing.plus.price")}
              cadence={t("lp.pricing.plus.cadence")}
              tagline={t("lp.pricing.plus.tagline")}
              features={[
                t("lp.pricing.plus.f1"),
                t("lp.pricing.plus.f2"),
                t("lp.pricing.plus.f3"),
                t("lp.pricing.plus.f4"),
              ]}
              cta={t("lp.pricing.plus.cta")}
              ctaHref="/upgrade"
              highlight={true}
              badge={t("lp.pricing.badge.popular")}
            />
            {/* This card is the landing page's own, not PricingGrid's — the
                live LP builds its pricing block from lp.pricing.* keys and
                shares nothing with TIERS. Hiding Pro in PricingGrid alone
                would leave it standing right here, which is the whole reason
                this guard is a separate edit. Wrapper only: the card markup
                keeps its indentation so this stays a two-line change. */}
            {isProEnabled() && (
            <PricingCard
              name={t("lp.pricing.pro.name")}
              price={t("lp.pricing.pro.price")}
              cadence={t("lp.pricing.pro.cadence")}
              tagline={t("lp.pricing.pro.tagline")}
              features={[
                t("lp.pricing.pro.f1"),
                t("lp.pricing.pro.f2"),
                t("lp.pricing.pro.f3"),
                t("lp.pricing.pro.f4"),
              ]}
              cta={t("lp.pricing.pro.cta")}
              ctaHref="/upgrade"
              highlight={false}
            />
            )}
          </RevealGroup>
          <Reveal as="p" className="mt-8 text-center">
            <Link
              href="/upgrade"
              className="text-sm font-semibold text-pine underline-offset-2 hover:underline"
            >
              {t("lp.pricing.compare")}
            </Link>
          </Reveal>
        </div>
      </section>
      </NativeGate>
      )}

      {/* ── 8. FINAL CTA ────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6">
        <Reveal className="relative overflow-hidden rounded-[var(--radius-card)] bg-pine p-10 text-center shadow-lift sm:p-16">
          <div className="genkou absolute inset-0 opacity-[0.07]" aria-hidden />
          <div className="relative">
            {/* The real Obie, replacing the placeholder SVG the component
                itself asks to be swapped out. Served as webp — the source png
                is 640px and 556KB for a 56px slot, which is most of the page's
                image weight spent below the fold. */}
            <ObieFront className="mx-auto mb-4 block h-28 w-auto" />
            <h2 className="lp-head mx-auto max-w-2xl font-serif text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
              {t("lp.cta.h2")}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-lg text-cream/75">{t("lp.cta.subhead")}</p>
            <div className="mt-8">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-cream px-7 text-base font-bold text-pine transition hover:bg-paper active:scale-95"
              >
                {t("lp.cta.btn")} <Icon.arrow className="h-5 w-5" />
              </Link>
            </div>
            <p className="mt-4 text-sm text-cream/40">{t("lp.cta.microcopy")}</p>
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-sm text-muted">{t("landing.footer.copy")}</p>
        </div>
        <div className="border-t border-line px-4 py-4 text-center text-xs leading-relaxed text-muted">
          <p>{t("landing.footer.disclaimer")}</p>
          <p className="mt-1">{t("landing.footer.beta")}</p>
          <p className="mt-1">
            <Link href="/terms" className="font-semibold text-moss-600 hover:text-pine">{t("landing.footer.termsLink")}</Link>
            {" · "}
            <Link href="/privacy" className="font-semibold text-moss-600 hover:text-pine">{t("landing.footer.privacyLink")}</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}

function DiaryCard({ t }: { t: T }) {
  return (
    <div className="relative pb-16 pr-4">
      <div
        className="relative rounded-2xl border border-line bg-paper p-5 shadow-lift"
        style={{ transform: "rotate(-1.2deg)" }}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-medium text-muted">{t("lp.heroCard.label")}</span>
          <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-pine">N4</span>
        </div>
        {/* Example diary — Japanese on purpose, not interface text. */}
        <p className="mb-4 font-jp text-[15px] leading-relaxed text-ink">
          今日は友達と公園に行きました。天気がよくて、
          <span className="underline decoration-apricot decoration-2 underline-offset-4">楽しいでした</span>！
        </p>
        <div className="rounded-xl bg-mint/50 p-3.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-moss-600">
            <Icon.check className="h-3.5 w-3.5" /> {t("lp.heroCard.rewriteLabel")}
          </p>
          <p className="font-jp text-[14px] leading-relaxed text-ink/80">
            今日は友達と公園に行きました。天気がよくて、
            <span className="font-semibold text-pine">楽しかったです</span>！
          </p>
        </div>
      </div>
      {/* Obie at the card's corner with the streak line — the same vector
          Obie the app uses, not a photo cropped into a circle. */}
      <div className="absolute -bottom-1 right-0 flex items-end gap-1">
        <p className="mb-3 rounded-2xl rounded-br-sm bg-paper px-3 py-2 text-xs text-ink/70 shadow-card">
          <span className="font-bold text-apricot">{t("lp.heroCard.streak")}</span> {t("lp.heroCard.keepGoing")}
        </p>
        <ObieFront className="obie-act-wag block h-24 w-auto" />
      </div>
    </div>
  );
}

function PricingCard({
  name, price, cadence, tagline, features, cta, ctaHref, highlight, badge,
}: {
  name: string;
  price: string;
  cadence: string;
  tagline: string;
  features: string[];
  cta: string;
  ctaHref: string;
  highlight: boolean;
  badge?: string;
}) {
  return (
    <Card
      className={[
        "relative flex flex-col p-6",
        highlight ? "ring-2 ring-moss" : "",
      ].filter(Boolean).join(" ")}
    >
      {badge && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-pine px-3 py-1 text-[11px] font-bold text-cream">
          {badge}
        </span>
      )}
      <h3 className="font-serif text-xl font-bold text-pine">{name}</h3>
      <p className="mt-1">
        <span className="font-serif text-3xl font-bold text-pine">{price}</span>
        {cadence && <span className="ml-0.5 text-sm text-muted">{cadence}</span>}
      </p>
      <p className="mt-2 min-h-[2.5rem] text-xs leading-snug text-ink/60">{tagline}</p>
      <ul className="mt-4 flex-1 space-y-2">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-ink/80">
            <Icon.check className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <Link
          href={ctaHref}
          className={
            highlight
              ? "block w-full rounded-full bg-pine px-4 py-2.5 text-center text-sm font-semibold text-cream transition hover:bg-pine/90"
              : "block w-full rounded-full border border-pine/40 px-4 py-2.5 text-center text-sm font-semibold text-pine transition hover:bg-mint/30"
          }
        >
          {cta}
        </Link>
      </div>
    </Card>
  );
}
