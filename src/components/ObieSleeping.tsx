import { Blob, Curls, EAR, EAR_FAR, FUR, FUR_FAR, FUR_HI, Glow, LINE, fluff, pivot } from "@/components/ObieRig";

/**
 * Obie asleep, curled up with his chin on his paws — the empty feed.
 *
 * Same drawing rules as ObieRig and ObieFront. He breathes slowly, an ear
 * twitches now and then, and three z's drift up; all of it stops under reduced
 * motion (globals.css, "Obie asleep"). Decorative.
 *
 * viewBox 0 0 170 120, facing left.
 */
export function ObieSleeping({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 170 120" className={`obie-sleep ${className}`} style={{ overflow: "visible" }}>
      {["z", "z", "Z"].map((z, i) => (
        <text
          key={i}
          className="obie-sleep-z"
          x={84 + i * 11}
          y={44 - i * 12}
          fontSize={10 + i * 3}
          fontWeight={700}
          fill="#5b8a6f"
          style={{ animationDelay: `${i * 0.9}s` }}
        >
          {z}
        </text>
      ))}
      <ellipse cx={90} cy={111} rx={62} ry={5} fill={LINE} opacity={0.14} />
      <g className="obie-sleep-body" style={pivot(96, 108)}>
        <Blob parts={[[136, 86, 6], ...fluff(148, 76, 10.5, 10.5, 8, 4.5)]} fill={FUR} />
        <Glow cx={145} cy={72} rx={4.5} ry={3.4} />
        <Blob parts={fluff(130, 100, 13, 7.5, 7, 4)} fill={FUR_FAR} />
        <Blob parts={fluff(98, 82, 48, 24, 16, 7, 0.2)} fill={FUR} />
        <Glow cx={100} cy={66} rx={26} ry={6} />
        <Curls at={[[86, 80], [104, 88], [118, 76], [94, 70]]} />
      </g>
      <Blob parts={fluff(44, 101, 13, 6.5, 7, 3.6)} fill={FUR} />
      <Blob parts={fluff(64, 103, 12, 6, 7, 3.6)} fill={FUR} />
      <g className="obie-sleep-head" style={pivot(66, 98)}>
        <Blob parts={fluff(27, 80, 7, 11, 6, 3.6)} fill={EAR_FAR} />
        <Blob parts={[[68, 90, 13], [58, 94, 11]]} fill={FUR} />
        <Blob parts={fluff(52, 74, 27, 24, 15, 7, 0.1)} fill={FUR} />
        <Glow cx={50} cy={58} rx={13} ry={5} />
        <Curls at={[[44, 58], [58, 54], [64, 66]]} />
        <ellipse cx={37} cy={80} rx={4} ry={2.4} fill="#F08C7A" opacity={0.5} />
        <ellipse cx={64} cy={79} rx={4} ry={2.4} fill="#F08C7A" opacity={0.5} />
        <Blob parts={fluff(44, 87, 12.5, 8.5, 9, 3.8)} fill={FUR_HI} />
        <path d="M35.5 73.5 q4.5 3.6 9 0" fill="none" stroke="#1C110C" strokeWidth={2} strokeLinecap="round" />
        <path d="M54.5 73 q4.5 3.6 9 0" fill="none" stroke="#1C110C" strokeWidth={2} strokeLinecap="round" />
        <ellipse cx={44} cy={83} rx={4.2} ry={3.1} fill="#24120C" />
        <ellipse cx={42.9} cy={82} rx={1.3} ry={0.8} fill="#fff" opacity={0.7} />
        <path d="M40 89.5 Q44 91.5 48 89.5" fill="none" stroke={LINE} strokeWidth={1.3} strokeLinecap="round" />
        <g className="obie-sleep-ear" style={pivot(74, 64)}>
          <Blob parts={fluff(76, 84, 11.5, 18, 10, 5.2)} fill={EAR} />
          <Glow cx={74} cy={76} rx={4.5} ry={6.5} />
          <Curls at={[[72, 82], [77, 92]]} color="#7E2A12" />
        </g>
      </g>
    </svg>
  );
}
