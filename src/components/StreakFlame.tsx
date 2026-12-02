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
      <g className="streak-flame-body">
        <path
          d="M16 2.5 C18.5 8 25 11.5 25 21 C25 27.5 21 32.5 16 32.5 C11 32.5 7 27.5 7 21 C7 16.5 9.5 13.5 11.5 11.5 C11.5 15 13 17 14.5 17.5 C13.5 12 15 7 16 2.5 Z"
          fill="#E8743B"
          stroke="#4E2112"
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        <g className="streak-flame-core">
          <path
            d="M16 15 C17.5 19 21 21 21 25.5 C21 29 18.8 31 16 31 C13.2 31 11 29 11 25.5 C11 22.5 13 21 14 19.5 C14.5 21.5 15.5 22 16.2 22 C15.4 19.5 15.6 17 16 15 Z"
            fill="#F7C444"
          />
          <ellipse cx={16} cy={27} rx={2.6} ry={3} fill="#FFF0B8" />
        </g>
        <path d="M12 13 C11 15.5 10.4 17.5 10.6 19.5" fill="none" stroke="#F4A06A" strokeWidth={1.3} strokeLinecap="round" />
      </g>
    </svg>
  );
}
