/**
 * The streak's flame, drawn in Obie's style (warm outline, soft highlight) so
 * it can move: it flares up with a few sparks when it appears, then flickers
 * gently. Motion is in globals.css under "Streak flame"; decorative.
 */
export function StreakFlame({ className = "", burst = false }: { className?: string; burst?: boolean }) {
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
            fill={i % 2 ? "#F4B23E" : "#E8743B"}
            style={{ ["--sx" as string]: `${(x - 16) * 1.9}px`, ["--sy" as string]: `${(y - 20) * 1.6}px`, animationDelay: `${i * 30}ms` }}
          />
        ))}
      {/* Depth: the body warms from gold at the tip to a deep orange at the
          base, the core glows from white-hot outward. Same ids on every flame
          on a page are fine — the definitions are identical. */}
      <defs>
        <linearGradient id="sf-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6A13C" />
          <stop offset="0.55" stopColor="#EC7A36" />
          <stop offset="1" stopColor="#D9532B" />
        </linearGradient>
        <radialGradient id="sf-core" cx="0.5" cy="0.78" r="0.62">
          <stop offset="0" stopColor="#FFF6CF" />
          <stop offset="0.45" stopColor="#FCD45A" />
          <stop offset="1" stopColor="#F6A93A" />
        </radialGradient>
      </defs>
      <g className="streak-flame-body">
        <path
          d="M16 2.5 C18.5 8 25 11.5 25 21 C25 27.5 21 32.5 16 32.5 C11 32.5 7 27.5 7 21 C7 16.5 9.5 13.5 11.5 11.5 C11.5 15 13 17 14.5 17.5 C13.5 12 15 7 16 2.5 Z"
          fill="url(#sf-body)"
          stroke="#4E2112"
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        <g className="streak-flame-core">
          <path
            d="M16 15 C17.5 19 21 21 21 25.5 C21 29 18.8 31 16 31 C13.2 31 11 29 11 25.5 C11 22.5 13 21 14 19.5 C14.5 21.5 15.5 22 16.2 22 C15.4 19.5 15.6 17 16 15 Z"
            fill="url(#sf-core)"
          />
          <ellipse cx={16} cy={27.5} rx={2.2} ry={2.6} fill="#FFFBEA" opacity={0.9} />
        </g>
        <path d="M12 13 C11 15.5 10.4 17.5 10.6 19.5" fill="none" stroke="#FFD08A" strokeWidth={1.3} strokeLinecap="round" opacity={0.85} />
      </g>
    </svg>
  );
}
