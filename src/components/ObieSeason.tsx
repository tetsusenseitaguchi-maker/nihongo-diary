import { seasonOf, type Season } from "@/lib/walk";

/**
 * Obie dressed for the season: a scarf in winter, a cherry blossom in spring,
 * a straw hat in summer, a maple leaf in autumn. Drawn into ObieRig and
 * ObieFront (and so into every Obie built on them), in each one's own scene
 * coordinates.
 *
 * The season is the current month (UTC), the same split as the walk's road
 * tints (lib/walk seasonOf). Server and client agree except in the minutes
 * around a month boundary, where the first client render may redraw it.
 */

const LINE = "#4E2112";

export function currentSeason(): Season {
  return seasonOf(new Date().toISOString().slice(0, 10));
}

/** Something round the neck: drawn over the collar. */
export function SeasonNeck({ view }: { view: "side" | "front" }) {
  if (currentSeason() !== "winter") return null;
  const d = view === "side" ? "M114 84 Q134 99 158 85" : "M56 89 Q80 104 104 89";
  const tail =
    view === "side"
      ? "M122 90 L118 110 L127 111 L129 92 Z"
      : "M66 95 L61 117 L70 119 L74 97 Z";
  return (
    <g>
      <path d={d} fill="none" stroke={LINE} strokeWidth={12} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#D6493A" strokeWidth={8.4} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#FBF4E4" strokeWidth={8.4} strokeDasharray="2 9" />
      <path d={tail} fill="#D6493A" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
      <path
        d={view === "side" ? "M119.5 104 l8 1 M118.8 108 l8 .8" : "M62.5 111 l8 2 M61.5 115 l8 2"}
        stroke="#FBF4E4"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Something on the head: drawn last, over the ears. */
export function SeasonHead({ view }: { view: "side" | "front" }) {
  const season = currentSeason();
  if (season === "winter") return null;
  // Where the head's top sits in each scene.
  const [hx, hy] = view === "side" ? [138, 37] : [80, 36];
  if (season === "summer") {
    return (
      <g>
        <ellipse cx={hx} cy={hy + 2} rx={37} ry={8.5} fill="#E8C27A" stroke={LINE} strokeWidth={2} />
        <path
          d={`M${hx - 18} ${hy + 1} Q${hx - 17} ${hy - 19} ${hx} ${hy - 19} Q${hx + 17} ${hy - 19} ${hx + 18} ${hy + 1} Z`}
          fill="#EFCF8C"
          stroke={LINE}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path d={`M${hx - 17.5} ${hy - 4} Q${hx} ${hy - 1} ${hx + 17.5} ${hy - 4}`} fill="none" stroke="#D6493A" strokeWidth={4} />
        <path d={`M${hx - 10} ${hy - 13} Q${hx} ${hy - 16} ${hx + 8} ${hy - 13}`} fill="none" stroke="#F7E2B0" strokeWidth={1.6} strokeLinecap="round" />
      </g>
    );
  }
  // spring / autumn: a small flower or leaf tucked by the ear.
  const [fx, fy] = view === "side" ? [152, 32] : [101, 34];
  if (season === "spring") {
    return (
      <g>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse
            key={a}
            cx={fx}
            cy={fy - 4.2}
            rx={3.4}
            ry={4.6}
            transform={`rotate(${a} ${fx} ${fy})`}
            fill="#F6B8C8"
            stroke={LINE}
            strokeWidth={1.3}
          />
        ))}
        <circle cx={fx} cy={fy} r={2.2} fill="#F2C14E" stroke={LINE} strokeWidth={1} />
      </g>
    );
  }
  return (
    <g transform={`translate(${fx} ${fy}) rotate(-18) scale(0.55)`}>
      <path
        d="M0 -16 L4 -7 L13 -10 L9 -2 L16 2 L7 4 L9 13 L1 7 L0 16 L-1 7 L-9 13 L-7 4 L-16 2 L-9 -2 L-13 -10 L-4 -7 Z"
        fill="#D9572B"
        stroke={LINE}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M0 -10 V16" stroke="#9E3A17" strokeWidth={1.6} />
    </g>
  );
}
