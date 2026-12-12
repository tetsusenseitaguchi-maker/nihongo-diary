import { Fragment } from "react";
import Link from "next/link";
import { Card } from "@/components/ui";
import { Furigana } from "@/components/Furigana";
import { ObieRig, RIG_CENTRE_X, RIG_FEET_Y, RIG_SCALE, RIG_VIEW } from "@/components/ObieRig";
import { WalkArrival } from "@/components/WalkArrival";
import { getLocaleFromCookie, getServerT } from "@/lib/i18n-server";
import { planWalk, seasonOf, type Destination, type Season, type WalkStep } from "@/lib/walk";
import { walkArtFor } from "@/lib/walk-art";
import { WalkReplay } from "@/components/WalkReplay";
import { WalkScenery, WalkSnow } from "@/components/WalkScenery";

/**
 * Obie's walk: one footprint per diary, Obie at the front, the next two places
 * ahead of him.
 *
 * A server component with no client JavaScript at all. Everything that can be
 * pressed is HTML (the footprints are links); everything else is decoration in
 * CSS and one small SVG.
 *
 * ── Layout ────────────────────────────────────────────────────────────────
 * The past is drawn to scale, one STEP per diary, in stretches that
 * end at each destination reached. Every stretch has content-visibility: auto,
 * and its size is known from its count, so off-screen stretches cost nothing
 * to paint and nothing jumps when they come into view.
 *
 * The future is NOT to scale. It is a short fixed strip — see Ahead — and the
 * count of the places beyond it is in the header, so that the road ahead
 * takes as little of a 343px phone card as it can and the rest is footprints.
 *
 * The scroller is flex-row-reverse, which makes browsers start it at the right
 * edge: Obie and the road ahead are what is on screen, with no script moving
 * the scroll position after the page has painted.
 *
 * ── Motion ────────────────────────────────────────────────────────────────
 * At rest Obie stands, blinks and slowly sways his tail (see ObieRig). Once a
 * day, when the count has gone up, he walks one STEP forward, the newest
 * footprint is stamped, and he hops — see WalkArrival. No smooth scrolling.
 */

const H = 120; // scene height
const ROAD_BOTTOM = 22;
const ROAD_H = 14;
const ROAD_TOP = ROAD_BOTTOM + ROAD_H;
/**
 * One diary. 22px, not the 44 first drawn: at 44 a 343px phone card had room
 * for one or two footprints beside Obie and the road ahead, and the road read
 * as empty. The target is 8+ footprints on screen at 375px.
 *
 * Each footprint's tap target is 22px wide and 44px tall, and alternate ones
 * sit 10px apart vertically, so neighbouring centres are sqrt(22² + 10²) ≈
 * 24.2px apart — which is what WCAG 2.5.8 asks of a target smaller than 24px.
 * Do not remove the zigzag without widening STEP back to 24.
 */
const STEP = 22;
const ZIGZAG = 5;
const MARK_W = 64; // a destination reached, inside the past
/**
 * Obie's slot holds his legs. Drawn side-on he is ~66px from tail to nose, so
 * the tail overhangs the last footprints and the head the road ahead, both
 * well above the road. His body's centre sits on the slot's centre.
 */
const OBIE_W = 44;
const OBIE_LEFT = OBIE_W / 2 - (RIG_CENTRE_X - RIG_VIEW.x) * RIG_SCALE;
/** Px from his paws down to the bottom of his box, so the drawn paws land on the road's middle. */
const OBIE_UNDER_FEET = (RIG_VIEW.y + RIG_VIEW.h - RIG_FEET_Y) * RIG_SCALE;
/** Pale footprints ahead: one per diary still to write, up to MAX_GHOSTS. */
const GHOST = 11;
const MAX_GHOSTS = 5;
const NEXT_W = 46;
const AFTER_W = 26;

/**
 * Roughly how wide a destination's name is drawn, in px — its visible
 * characters (readings excluded) times the font size, which is close for CJK.
 *
 * Needed because nothing here may overflow its box: a stretch of past road has
 * content-visibility: auto, which clips paint to the stretch, and the strip
 * ahead sits at the right edge of a row-reverse scroller, where overflow to the
 * right cannot be scrolled to. Either way a long name (北海道神宮の鳥居) would
 * be cut off, so boxes are sized to hold it.
 */
function nameWidth(name: string, fontPx: number): number {
  // + the paper label's padding on both sides (Landmark, px-1.5).
  return [...name.replace(/\([^)]*\)/g, "")].length * fontPx + 12;
}

const SEASON_TINT: Record<Season, string> = {
  spring: "var(--walk-spring)",
  summer: "var(--walk-summer)",
  autumn: "var(--walk-autumn)",
  winter: "var(--walk-winter)",
};
/** A small drawn sprig by the road for each season — same hand as Obie,
 *  instead of emoji (which come out differently on every phone). */
function SeasonSprig({ season }: { season: Season }) {
  switch (season) {
    case "spring":
      return (
        <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={8} cy={4.4} rx={2.6} ry={3.4} fill="#F4B6C6" stroke="#C9788D" strokeWidth={0.7} transform={`rotate(${a} 8 8)`} />
          ))}
          <circle cx={8} cy={8} r={1.6} fill="#F7D774" />
        </svg>
      );
    case "summer":
      return (
        <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden>
          <path d="M8 15 V8" stroke="#4E7A4C" strokeWidth={1.1} strokeLinecap="round" />
          {[0, 120, 240].map((a) => (
            <path key={a} d="M8 8 C5 7 4.4 3.6 6.6 3 C7.6 2.7 8 3.6 8 4.4 C8 3.6 8.4 2.7 9.4 3 C11.6 3.6 11 7 8 8 Z" fill="#8DBF7E" stroke="#4E7A4C" strokeWidth={0.7} transform={`rotate(${a - 10} 8 8)`} />
          ))}
        </svg>
      );
    case "autumn":
      return (
        <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden>
          <path d="M8 1.5 L9.3 5 L12.6 3.8 L11.4 7.2 L14.6 8 L11.8 9.6 L12.6 12.4 L9.2 11 L8 14.5 L6.8 11 L3.4 12.4 L4.2 9.6 L1.4 8 L4.6 7.2 L3.4 3.8 L6.7 5 Z" fill="#E08A4A" stroke="#A9552A" strokeWidth={0.7} strokeLinejoin="round" />
          <path d="M8 14.5 V7" stroke="#A9552A" strokeWidth={0.7} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 16 16" width={12} height={12} aria-hidden>
          <g stroke="#8FA9CC" strokeWidth={1.2} strokeLinecap="round">
            {[0, 60, 120].map((a) => (
              <path key={a} d="M8 2 V14 M6.4 3.6 L8 5 L9.6 3.6 M6.4 12.4 L8 11 L9.6 12.4" fill="none" transform={`rotate(${a} 8 8)`} />
            ))}
          </g>
        </svg>
      );
  }
}

export async function ObieWalk({
  steps,
  todayStr,
  className = "",
}: {
  /**
   * Every diary the learner has, oldest first — id and diary_date only.
   *
   * ⚠️ This must be ALL of them. The dashboard's diary_entries query has no
   * .limit(), and this is the reason not to add one there without giving the
   * walk its own count: with a limit, the road would silently stop at that
   * number and the destinations past it would never be reached.
   */
  steps: WalkStep[];
  /** The learner's today, for the season of the road under Obie. */
  todayStr: string;
  /** Placement from the caller — on the dashboard, a grid span. */
  className?: string;
}) {
  const t = await getServerT();
  const locale = await getLocaleFromCookie();
  const plan = planWalk(steps);
  const todayYear = todayStr.slice(0, 4);

  const dateLabel = (d: string) => {
    const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", timeZone: "UTC" };
    if (d.slice(0, 4) !== todayYear) opts.year = "numeric";
    return new Date(`${d}T00:00:00Z`).toLocaleDateString(locale, opts);
  };

  const toNext = plan.next
    ? t(plan.next.at - plan.total === 1 ? "dashboard.walk.toNextOne" : "dashboard.walk.toNext", {
        n: plan.next.at - plan.total,
      })
    : null;

  const beyondLabel =
    plan.beyond > 0
      ? plan.beyond === 1
        ? t("dashboard.walk.beyondOne")
        : t("dashboard.walk.beyond", { n: plan.beyond })
      : null;

  let offset = 0; // running footprint index across stretches

  return (
    <Card accent="apricot" className={`overflow-hidden p-0 ${className}`} tour="home-walk">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-5 pt-4">
        <div className="flex items-center gap-2">
          <h2 className="font-serif text-lg font-bold text-pine">{t("dashboard.walk.title")}</h2>
        </div>
        <p className="text-xs text-ink/70">
          {/* No number at zero — the same rule as the cumulative card: a
              count with nothing in it is a receipt, not encouragement. */}
          {plan.total > 0 && (
            <>
              <span className="font-semibold text-pine">
                {plan.total === 1
                  ? t("dashboard.walk.countOne")
                  : t("dashboard.walk.count", { n: plan.total })}
              </span>
              {" · "}
            </>
          )}
          {plan.next && toNext ? (
            <WithPlace text={toNext} place={plan.next.name} />
          ) : (
            t("dashboard.walk.allReached")
          )}
          {/* In the header rather than the scene: the scene's width belongs to
              the footprints. */}
          {beyondLabel && <span className="block text-right text-[11px] text-muted">{beyondLabel}</span>}
        </p>
      </div>

      {/* The only client code in the walk: decides once, on arrival, whether
          the newest footprint and Obie play their 1.2s step. */}
      <WalkArrival
        total={plan.total}
        todayStr={todayStr}
        reached={(() => {
          // The place today's count lands on exactly — celebrated after the step.
          const d = plan.legs.find((l) => l.reached?.at === plan.total)?.reached;
          return d ? { at: d.at, name: d.name, art: walkArtFor(d.slug) } : null;
        })()}
      >
      <div className="relative">
      <div
        role="region"
        aria-label={t("dashboard.walk.scrollLabel")}
        tabIndex={0}
        className="walk-scene flex flex-row-reverse overflow-x-auto overscroll-x-contain pb-2"
      >
        {/* mx-auto: when everything fits (a new learner), the strip is
            centred instead of leaving the right third of the card empty.
            When it does not fit, auto margins are zero and row-reverse starts
            at the right. pl-5 leaves the oldest footprint clear of the left
            fade (walk-scene in globals.css) once scrolled all the way back. */}
        <div className="walk-land relative mx-auto flex shrink-0 pl-5">
          {/* The world behind the road, as wide as the road is long. */}
          <WalkScenery
            season={seasonOf(todayStr)}
            width={plan.legs.reduce((sum, leg) => sum + leg.steps.length * STEP + (leg.reached ? Math.max(MARK_W, nameWidth(leg.reached.name, 11) + 8) : 0), 0) + OBIE_W + 240}
            height={H}
            roadTop={ROAD_TOP}
            roadBottom={ROAD_BOTTOM}
          />
          {plan.legs.map((leg, k) => {
            const start = offset;
            offset += leg.steps.length;
            const markW = leg.reached ? Math.max(MARK_W, nameWidth(leg.reached.name, 11) + 8) : 0;
            const w = leg.steps.length * STEP + markW;
            return (
              <div
                key={leg.reached?.slug ?? "tail"}
                className="walk-leg relative shrink-0"
                style={{ width: w, height: H, containIntrinsicSize: `${w}px ${H}px` }}
              >
                <div
                  aria-hidden
                  className={`walk-road absolute ${k === 0 ? "rounded-l-full" : ""}`}
                  style={{ left: 0, right: 0, bottom: ROAD_BOTTOM, height: ROAD_H, background: roadGradient(leg.steps) }}
                />
                {leg.steps.map((s, i) => {
                  const n = start + i;
                  return (
                    <Fragment key={s.id}>
                      {n % 6 === 3 && (
                        <span
                          aria-hidden
                          className="absolute leading-none"
                          style={{ left: i * STEP + 4, bottom: ROAD_TOP + 2 + (n % 12 < 6 ? 0 : 8) }}
                        >
                          <SeasonSprig season={seasonOf(s.diary_date)} />
                        </span>
                      )}
                      {/* prefetch={false}: this is the screen everyone opens
                          first, and a dozen footprints on screen would each
                          fetch a diary nobody asked for. Going back is the
                          occasional action here, not the likely next one. */}
                      <Link
                        href={`/diary/${s.id}`}
                        prefetch={false}
                        aria-label={t("dashboard.walk.footprint", { date: dateLabel(s.diary_date) })}
                        className={`walk-paw absolute block h-11 rounded-full ${n === plan.total - 1 ? "walk-paw-newest" : ""}`}
                        style={{
                          left: i * STEP,
                          width: STEP,
                          bottom: ROAD_BOTTOM + ROAD_H / 2 - 22 + (n % 2 ? ZIGZAG : -ZIGZAG),
                        }}
                      />
                    </Fragment>
                  );
                })}
                {leg.reached && (
                  <div
                    className="absolute flex justify-center"
                    style={{ left: leg.steps.length * STEP, width: markW, bottom: ROAD_TOP - 4 }}
                  >
                    <Landmark dest={leg.reached} state="reached" size={48} />
                  </div>
                )}
              </div>
            );
          })}

          {/* Obie, at the front, facing the way the road runs. */}
          <div className="relative shrink-0" style={{ width: OBIE_W, height: H }}>
            <div
              aria-hidden
              className={`walk-road absolute ${plan.legs.length === 0 ? "rounded-l-full" : ""}`}
              style={{ left: 0, right: 0, bottom: ROAD_BOTTOM, height: ROAD_H, background: SEASON_TINT[seasonOf(todayStr)] }}
            />
            {/* Feet on the middle of the road. z-10: his head overhangs the
                road ahead, which comes later in the DOM. */}
            <span
              className="walk-obie absolute z-10 block"
              style={{ left: OBIE_LEFT, bottom: ROAD_BOTTOM + ROAD_H / 2 - OBIE_UNDER_FEET }}
            >
              <ObieRig className="block" />
            </span>
          </div>

          <Ahead
            next={plan.next}
            after={plan.after}
            remaining={plan.next ? plan.next.at - plan.total : 0}
            tint={SEASON_TINT[seasonOf(todayStr)]}
          />
        </div>
      </div>
      {seasonOf(todayStr) === "winter" && <WalkSnow />}
      </div>
      </WalkArrival>
      {/* The walk's three doors in one quiet row under the road (they used to
          crowd the title and wrap): replay, stamp book, wardrobe. */}
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
          {/* The whole walk replayed, front door to today — see WalkReplay. */}
          <WalkReplay
            total={plan.total}
            places={plan.legs.flatMap((l) => (l.reached ? [{ at: l.reached.at, name: l.reached.name, art: walkArtFor(l.reached.slug) }] : []))}
            next={plan.next ? { at: plan.next.at, name: plan.next.name, art: walkArtFor(plan.next.slug) } : null}
          />
          {/* Every place as a stamp — see /stamps. */}
          <Link href="/stamps" className="press-in rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-pine hover:border-moss">
            📮 {t("stamps.open")}
          </Link>
          <Link href="/stamps#wardrobe" className="press-in rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-pine hover:border-moss">
            👕 {t("wardrobe.short")}
          </Link>
      </div>
    </Card>
  );
}

/**
 * The road ahead: one pale footprint per diary still to write (up to five,
 * then a dotted gap), so "5 more" is five marks on the road; then the next
 * place with its name above it and, smaller and nameless, the one after — both
 * standing on a level road. Only the size says which is further away; a road that
 * climbed read as a slope rather than as distance.
 */
function Ahead({
  next,
  after,
  remaining,
  tint,
}: {
  next: Destination | null;
  after: Destination | null;
  remaining: number;
  tint: string;
}) {
  if (!next) return <div className="shrink-0" style={{ width: 24, height: H }} />;

  const ghosts = Math.min(remaining, MAX_GHOSTS);
  // One to go is the moment this whole feature is for — the learner who has
  // written once — so that single pale footprint is drawn at the real
  // footprint's size rather than as a small mark that is easy to miss.
  const ghost = remaining === 1 ? 16 : GHOST;
  const dotted = remaining > MAX_GHOSTS;
  const nextX = 2 + ghosts * ghost + (dotted ? 8 : 0) + 2;
  const nextMid = nextX + NEXT_W / 2;
  // The one after has no name, so it can stand right beside the next sign:
  // its picture sits below the height of the next one's name.
  const afterX = nextX + NEXT_W + 4;
  const w = Math.ceil(
    Math.max(
      (after ? afterX + AFTER_W : nextX + NEXT_W) + 2,
      nextMid + nameWidth(next.name, 11) / 2 + 2,
    ),
  );
  // Level, narrowing a little toward the far end.
  const top = H - ROAD_TOP;
  const bottom = H - ROAD_BOTTOM;
  const road = `0,${top} ${w},${top + 3} ${w},${bottom - 3} 0,${bottom}`;

  return (
    <div className="relative shrink-0" style={{ width: w, height: H }}>
      <svg aria-hidden className="absolute inset-0" width={w} height={H} viewBox={`0 0 ${w} ${H}`}>
        <polygon points={road} fill={tint} />
        {/* the same rim as the road behind: light along the top, a shade below */}
        <polyline points={`0,${top + 1} ${w},${top + 4}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={2} fill="none" />
        <polyline points={`0,${bottom - 1} ${w},${bottom - 4}`} stroke="#3A2A1A" strokeOpacity={0.08} strokeWidth={2} fill="none" />
      </svg>
      {Array.from({ length: ghosts }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="walk-paw-ghost absolute block"
          style={{
            left: 2 + i * ghost,
            width: ghost,
            height: ghost,
            bottom: ROAD_BOTTOM + ROAD_H / 2 - ghost / 2 + (i % 2 ? 2 : -2),
          }}
        />
      ))}
      {dotted && (
        <span
          aria-hidden
          className="absolute block w-1.5 border-t-2 border-dotted border-muted/50"
          style={{ left: 3 + ghosts * GHOST, bottom: ROAD_BOTTOM + ROAD_H / 2 }}
        />
      )}
      <div className="absolute flex justify-center" style={{ left: nextX, width: NEXT_W, bottom: ROAD_TOP - 4 }}>
        <Landmark dest={next} state="next" size={42} />
      </div>
      {after && (
        <div className="absolute flex justify-center" style={{ left: afterX, width: AFTER_W, bottom: ROAD_TOP - 3 }}>
          <Landmark dest={after} state="after" size={24} showName={false} />
        </div>
      )}
    </div>
  );
}

/**
 * A destination: its picture if public/walk/ has one, a signpost if not.
 *
 * Each stands on the ground with a soft contact shadow, and its name sits on
 * a small paper label so it reads against mountains and snow alike.
 * Reached places are in full colour; the next one is drawn a little muted
 * (not see-through — at 0.6 opacity the mountains showed through it and it
 * read as faded); the place after it is small and faint, without a name.
 */
function Landmark({
  dest,
  state,
  size,
  showName = true,
}: {
  dest: Destination;
  state: "reached" | "next" | "after";
  size: number;
  /**
   * False for the place after next: a small sign with no name. The name is
   * not needed yet — it becomes the next place soon enough — and the width it
   * took was worth two footprints behind Obie on a phone.
   */
  showName?: boolean;
}) {
  const src = walkArtFor(dest.slug);
  return (
    <div className="flex flex-col items-center">
      {showName && (
        <span className={`walk-label mb-1 rounded-full px-1.5 pb-[3px] pt-[2px] ${state === "reached" ? "" : "walk-label-ahead"}`}>
          <Furigana text={dest.name} className="whitespace-nowrap font-jp text-[11px] font-semibold leading-none text-pine" />
        </span>
      )}
      <span className={`walk-landmark walk-landmark-${state} relative block`}>
        <span aria-hidden className="walk-landmark-shadow absolute left-1/2 block" style={{ width: size * 0.9, bottom: -2 }} />
        {src ? (
          // A plain <img>: the files are already small and drawn at a fixed
          // size, and next/image would add an optimisation request per picture.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" className="relative block" />
        ) : (
          <span aria-hidden className="walk-sign relative block" style={{ width: size, height: size }} />
        )}
      </span>
    </div>
  );
}

/** "{n} more to {place}", with the place rendered as ruby wherever it falls. */
function WithPlace({ text, place }: { text: string; place: string }) {
  const [before, after = ""] = text.split("{place}");
  return (
    <>
      {before}
      <Furigana text={place} className="font-jp font-semibold text-pine" />
      {after}
    </>
  );
}

/**
 * The road under one stretch, coloured by the season of each diary on it.
 * One element with hard colour stops rather than one element per season run.
 * The destination at the end of a stretch continues the last diary's colour.
 */
function roadGradient(steps: WalkStep[]): string {
  if (steps.length === 0) return "transparent";
  const stops: string[] = [];
  let runStart = 0;
  let cur = seasonOf(steps[0].diary_date);
  for (let i = 1; i <= steps.length; i++) {
    const s = i < steps.length ? seasonOf(steps[i].diary_date) : null;
    if (s !== cur) {
      const from = runStart * STEP;
      const to = i < steps.length ? `${i * STEP}px` : "100%";
      stops.push(`${SEASON_TINT[cur]} ${from}px ${to}`);
      if (s) {
        runStart = i;
        cur = s;
      }
    }
  }
  return stops.length === 1 ? SEASON_TINT[cur] : `linear-gradient(to right, ${stops.join(", ")})`;
}
