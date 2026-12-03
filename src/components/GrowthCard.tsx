import { ObieFront } from "@/components/ObieFront";
import type { GrowthSummary, GrowthWeek } from "@/lib/growth";

type T = (key: string, vars?: Record<string, string | number>) => string;

/**
 * "Your growth" on the home screen: three small weekly bar charts (diaries,
 * length, corrections) for the last eight weeks, and Obie saying the one
 * thing that improved most.
 *
 * One hue throughout (pine): each chart is a single measure over time, so
 * colour carries nothing but "this week" (full pine) against earlier weeks
 * (a lighter step of the same pine). Every bar has a native tooltip, and a
 * visually hidden table carries the same numbers for screen readers.
 * Server-rendered; the bars grow in once with CSS (growth-bar).
 */
export function GrowthCard({ summary, t, locale }: { summary: GrowthSummary; t: T; locale: string }) {
  const { weeks } = summary;
  const fmtWeek = (w: GrowthWeek) =>
    new Date(`${w.start}T00:00:00Z`).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });

  // Obie's line: the biggest improvement, in this order of what matters.
  let line = t("growth.line.steady");
  if (summary.fixesChange !== null && summary.fixesChange <= -10) {
    line = t("growth.line.fixes", { n: Math.abs(summary.fixesChange) });
  } else if (summary.charsChange !== null && summary.charsChange >= 10) {
    line = t("growth.line.chars", { n: summary.charsChange });
  } else if (summary.diariesChange !== null && summary.diariesChange >= 10) {
    line = t("growth.line.diaries", { n: summary.diariesChange });
  }

  const charts: {
    key: "diaries" | "chars" | "fixes";
    label: string;
    note?: string;
    value: (w: GrowthWeek) => number | null;
    change: number | null;
    goodWhenDown?: boolean;
  }[] = [
    { key: "chars", label: t("growth.chars"), value: (w) => w.chars, change: summary.charsChange },
    {
      key: "fixes",
      label: t("growth.fixes"),
      note: t("growth.fixesNote"),
      value: (w) => w.fixes,
      change: summary.fixesChange,
      goodWhenDown: true,
    },
    { key: "diaries", label: t("growth.diaries"), value: (w) => (w.diaries > 0 ? w.diaries : null), change: summary.diariesChange },
  ];

  return (
    <section aria-label={t("growth.title")} className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
      <div className="flex items-start gap-3">
        <ObieFront crop="face" className="h-11 w-11 shrink-0" />
        <div className="min-w-0">
          <h2 className="font-serif text-lg font-bold text-pine">
            {t("growth.title")} <span className="text-xs font-normal text-muted">{t("growth.subtitle")}</span>
          </h2>
          <p className="mt-0.5 text-sm font-semibold text-ink/80">{line}</p>
        </div>
      </div>

      {/* The charts fold away (2026-12-03): the headline line above is what
          most people need on the home screen; the bars are one tap away. */}
      <details className="group mt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold text-moss-600 hover:border-moss [&::-webkit-details-marker]:hidden">
          {t("growth.show")}
          <span aria-hidden className="transition-transform group-open:rotate-180">▾</span>
        </summary>
      <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {charts.map((c) => {
          const values = weeks.map(c.value);
          const max = Math.max(1, ...values.map((v) => v ?? 0));
          const last = [...values].reverse().find((v) => v !== null) ?? null;
          const good = c.change !== null && (c.goodWhenDown ? c.change <= -10 : c.change >= 10);
          return (
            <figure key={c.key} className="min-w-0">
              <figcaption className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-muted">
                  {c.label}
                  {c.note && <span className="ml-1 text-[10px]">({c.note})</span>}
                </span>
                {c.change !== null && c.change !== 0 && (
                  <span className={`text-xs font-bold ${good ? "text-moss-600" : "text-muted"}`}>
                    {c.change > 0 ? "▲" : "▼"}
                    {Math.abs(c.change)}%
                  </span>
                )}
              </figcaption>
              <p className="font-serif text-2xl font-bold text-pine">{last ?? "–"}</p>
              <Bars values={values} max={max} weeks={weeks} fmtWeek={fmtWeek} label={c.label} />
              {/* The same numbers, for screen readers. */}
              <table className="sr-only">
                <caption>{c.label}</caption>
                <tbody>
                  {weeks.map((w, i) => (
                    <tr key={w.start}>
                      <th scope="row">{t("growth.week", { d: fmtWeek(w) })}</th>
                      <td>{values[i] ?? "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </figure>
          );
        })}
      </div>
      </details>
    </section>
  );
}

const W = 160;
const H = 48;
const BAR = 14;
const GAP = (W - BAR * 8) / 7;

function Bars({
  values,
  max,
  weeks,
  fmtWeek,
  label,
}: {
  values: (number | null)[];
  max: number;
  weeks: GrowthWeek[];
  fmtWeek: (w: GrowthWeek) => string;
  label: string;
}) {
  const lastIndex = values.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H + 2}`} className="mt-1 h-12 w-full" aria-hidden preserveAspectRatio="none">
      {/* Baseline: recessive. */}
      <line x1="0" x2={W} y1={H + 0.5} y2={H + 0.5} stroke="var(--color-line)" strokeWidth="1" />
      {values.map((v, i) => {
        const x = i * (BAR + GAP);
        const title = `${fmtWeek(weeks[i])}: ${v ?? "–"} (${label})`;
        if (v === null) {
          return (
            <g key={i}>
              <title>{title}</title>
              <rect x={x} y={0} width={BAR} height={H} fill="transparent" />
              <rect x={x + BAR / 2 - 2} y={H - 2} width={4} height={2} rx={1} fill="var(--color-line)" />
            </g>
          );
        }
        const h = Math.max(3, (v / max) * (H - 2));
        return (
          <g key={i}>
            <title>{title}</title>
            {/* A tall transparent hit area, so the tooltip is easy to reach. */}
            <rect x={x} y={0} width={BAR} height={H} fill="transparent" />
            <path
              className="growth-bar"
              style={{ ["--i" as string]: String(i), transformOrigin: `${x + BAR / 2}px ${H}px` }}
              d={`M${x},${H} V${H - h + 4} q0,-4 4,-4 h${BAR - 8} q4,0 4,4 V${H} Z`}
              fill="var(--color-pine)"
              opacity={i === lastIndex ? 1 : 0.38}
            />
          </g>
        );
      })}
    </svg>
  );
}
