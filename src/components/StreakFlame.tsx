import { FLAME_STAGES, flameStage } from "@/lib/flame";

/**
 * The streak's flame, drawn in Obie's style (warm outline, soft highlight) so
 * it can move: it flares up with a few sparks when it appears, then flickers
 * gently. Motion is in globals.css under "Streak flame"; decorative.
 *
 * `days` picks the flame's stage (lib/flame.ts): every full week it changes
 * colour, and from the first week small tongues grow at its sides. Without
 * `days` it is the first, orange flame.
 */
export function StreakFlame({ className = "", burst = false, days = 1 }: { className?: string; burst?: boolean; days?: number }) {
  const s = flameStage(days);
  const p = FLAME_STAGES[s];
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 32 36"
      className={`streak-flame ${burst ? "streak-flame-burst" : ""} ${className}`}
      style={{ overflow: "visible" }}
    >
      {burst &&
        [
          [9, 10],
          [16, 4],
          [23, 9],
          [6, 18],
          [26, 17],
        ].map(([x, y], i) => (
          <circle
            key={i}
            className="streak-spark"
            cx={16}
            cy={20}
            r={2.3}
            fill={p.spark[i % 2]}
            style={{ ["--sx" as string]: `${(x - 16) * 1.9}px`, ["--sy" as string]: `${(y - 20) * 1.6}px`, animationDelay: `${i * 30}ms` }}
          />
        ))}
      {/* Depth: the body runs from the stage's light colour at the tip to its
          deep one at the base; the core glows white-hot outward. One set of
          ids per stage — identical definitions, so repeats on a page are fine. */}
      <defs>
        <linearGradient id={`sf-body-${s}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.outer[0]} />
          <stop offset="0.55" stopColor={p.outer[1]} />
          <stop offset="1" stopColor={p.outer[2]} />
        </linearGradient>
        <radialGradient id={`sf-core-${s}`} cx="0.5" cy="0.78" r="0.62">
          <stop offset="0" stopColor={p.core[0]} />
          <stop offset="0.45" stopColor={p.mid[0]} />
          <stop offset="1" stopColor={p.mid[1]} />
        </radialGradient>
      </defs>
      <g className="streak-flame-body">
        {/* side tongues: one from the first week, two from the second */}
        {s >= 1 && (
          <path d="M9.4 31 C5.6 29.4 3.6 25.6 4.6 21.4 C5.2 19 6.6 17.6 7.6 16.6 C7.8 19 8.6 20.6 9.6 21.4" fill={`url(#sf-body-${s})`} stroke={p.line} strokeWidth={1.1} strokeOpacity={0.75} strokeLinejoin="round" />
        )}
        {s >= 2 && (
          <path d="M22.6 31 C26.4 29.4 28.4 25.6 27.4 21.4 C26.8 19 25.4 17.6 24.4 16.6 C24.2 19 23.4 20.6 22.4 21.4" fill={`url(#sf-body-${s})`} stroke={p.line} strokeWidth={1.1} strokeOpacity={0.75} strokeLinejoin="round" />
        )}
        <path
          d="M16 2.5 C18.5 8 25 11.5 25 21 C25 27.5 21 32.5 16 32.5 C11 32.5 7 27.5 7 21 C7 16.5 9.5 13.5 11.5 11.5 C11.5 15 13 17 14.5 17.5 C13.5 12 15 7 16 2.5 Z"
          fill={`url(#sf-body-${s})`}
          stroke={p.line}
          strokeWidth={1.2}
          strokeOpacity={0.75}
          strokeLinejoin="round"
        />
        <g className="streak-flame-core">
          <path
            d="M16 15 C17.5 19 21 21 21 25.5 C21 29 18.8 31 16 31 C13.2 31 11 29 11 25.5 C11 22.5 13 21 14 19.5 C14.5 21.5 15.5 22 16.2 22 C15.4 19.5 15.6 17 16 15 Z"
            fill={`url(#sf-core-${s})`}
          />
          <ellipse cx={16} cy={27.5} rx={2.2} ry={2.6} fill="#FFFFFF" opacity={0.85} />
        </g>
        <path d="M12 13 C11 15.5 10.4 17.5 10.6 19.5" fill="none" stroke="#FFFFFF" strokeWidth={1.3} strokeLinecap="round" opacity={0.55} />
      </g>
      {/* a glint at the tip from the platinum flame on */}
      {s >= 7 && <path className="streak-flame-star" d="M16 -3 L16.9 -0.6 L19.3 0.3 L16.9 1.2 L16 3.6 L15.1 1.2 L12.7 0.3 L15.1 -0.6 Z" fill="#FFFFFF" />}
    </svg>
  );
}
