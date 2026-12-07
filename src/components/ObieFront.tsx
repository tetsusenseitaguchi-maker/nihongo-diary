import type { CSSProperties, ReactNode } from "react";
import { Blob, COLLAR_LINE, Curls, EAR, Eye, FUR, FUR_FAR, FUR_HI, Glow, LINE, Shade, fluff, pivot } from "@/components/ObieRig";
import { ObieFace, SeasonHead, SeasonNeck } from "@/components/ObieSeason";

/**
 * Obie sitting and facing the learner — the dashboard's front-on pose.
 *
 * The same drawing rules and palette as ObieRig (the side-on Obie on the
 * walk), so the two read as one dog from two angles. Parts are separate groups
 * with their own pivots — body (breathes), head, both ears, tail, eyes — and
 * globals.css moves them; see "Obie on the dashboard" there. Server component,
 * no script, decorative (aria-hidden).
 *
 * Coordinates: viewBox 0 0 160 170, paws resting on y≈154.
 */

/** A front leg: two puffs and a paw with toe lines. */
function FrontLeg({ x }: { x: number }) {
  return (
    <>
      <Blob parts={[[x, 128, 8.5], [x, 140, 8.5], ...fluff(x, 150, 9.5, 6.5, 6, 3.8)]} fill={FUR} />
      <path
        d={`M${x - 3} 151 v3 M${x} 150.5 v3.5 M${x + 3} 151 v3`}
        stroke={LINE}
        strokeWidth={1}
        strokeLinecap="round"
        opacity={0.5}
      />
    </>
  );
}

function Ear({ side }: { side: "l" | "r" }) {
  const l = side === "l";
  const cx = l ? 47 : 113;
  return (
    <g className={`obie-front-ear obie-front-ear-${side}`} style={pivot(l ? 56 : 104, 46)}>
      <Blob parts={fluff(cx, 72, 12, 20, 10, 5.5)} fill={EAR} />
      <Glow cx={l ? 45 : 115} cy={62} rx={4.5} ry={7} />
      <Curls at={l ? [[43, 70], [48, 80]] : [[110, 70], [114, 80]]} color="#7E2A12" />
    </g>
  );
}

/** The whole dog, or just his head for a round avatar (ObiePhoto). */
const VIEW = { full: "0 0 160 170", face: "36 22 88 88" } as const;

export function ObieFront({
  className = "",
  style,
  crop = "full",
  children,
}: {
  className?: string;
  style?: CSSProperties;
  crop?: keyof typeof VIEW;
  /** Drawn in front of him, inside the hop — a prop such as ObieWriting's notebook. */
  children?: ReactNode;
}) {
  return (
    <svg
      aria-hidden
      focusable="false"
      className={`obie-front ${className}`}
      style={{ overflow: "visible", ...style }}
      viewBox={VIEW[crop]}
      preserveAspectRatio={crop === "face" ? "xMidYMid slice" : "xMidYMax meet"}
    >
      <ellipse className="obie-front-shadow" cx={80} cy={157} rx={40} ry={4.5} fill={LINE} opacity={0.14} style={pivot(80, 157)} />
      <g className="obie-front-hopper" style={pivot(80, 156)}>
        <g className="obie-front-tail" style={pivot(108, 138)}>
          <Blob parts={[[110, 138, 5], [116, 133, 5], ...fluff(124, 124, 10.5, 10.5, 8, 4.5)]} fill={FUR} />
          <Glow cx={121} cy={120} rx={4.5} ry={3.5} />
        </g>
        <g className="obie-front-body" style={pivot(80, 156)}>
          {/* Haunches, then the chest, then the hind paws peeking out at the sides. */}
          <Blob parts={[...fluff(52, 142, 15, 12, 8, 5), ...fluff(108, 142, 15, 12, 8, 5)]} fill={FUR_FAR} />
          <Blob parts={fluff(80, 120, 29, 32, 14, 7, 0.15)} fill={FUR} />
          <Glow cx={80} cy={108} rx={13} ry={9} />
          <Curls at={[[66, 120], [88, 128], [76, 136]]} />
          {/* under the chin, and where the front legs press against the chest */}
          <Shade cx={80} cy={99} rx={23} ry={8} o={0.3} />
          <Shade cx={69} cy={124} rx={9} ry={7} o={0.22} />
          <Shade cx={91} cy={124} rx={9} ry={7} o={0.22} />
          <Blob parts={fluff(46, 152, 9, 5.5, 6, 3.5)} fill={FUR_FAR} />
          <Blob parts={fluff(114, 152, 9, 5.5, 6, 3.5)} fill={FUR_FAR} />
          <FrontLeg x={69} />
          <FrontLeg x={91} />
        </g>
        <g className="obie-front-head" style={pivot(80, 92)}>
          {/* Gaze: the head drifts a little toward where he is looking
              (--gx / --gy, set by LivingObie); the eyes move further. */}
          <g className="obie-front-gaze">
          {/* Neck, so no background shows between chin and collar. */}
          <Blob parts={[[66, 90, 12], [94, 90, 12], [80, 94, 12]]} fill={FUR} />
          <path d="M58 89 Q80 102 102 89" fill="none" stroke={COLLAR_LINE} strokeWidth={8.6} strokeLinecap="round" />
          <path d="M58 89 Q80 102 102 89" fill="none" stroke="#2E6B47" strokeWidth={5} strokeLinecap="round" />
          <SeasonNeck view="front" />
          <Blob parts={fluff(80, 56, 30, 28, 16, 7.5, 0.1)} fill={FUR} />
          <Glow cx={76} cy={39} rx={14} ry={6} />
          <Curls at={[[68, 38], [84, 34], [62, 52], [94, 50]]} />
          <g className="obie-front-blush">
            <ellipse cx={62} cy={70} rx={4.6} ry={2.8} fill="#F08C7A" opacity={0.5} />
            <ellipse cx={98} cy={70} rx={4.6} ry={2.8} fill="#F08C7A" opacity={0.5} />
          </g>
          {/* Muzzle. */}
          <Blob parts={fluff(80, 74, 13.5, 10, 9, 4.2)} fill={FUR_HI} />
          <g className="obie-front-eye" style={pivot(80, 60)}>
            <g className="obie-front-eye-open">
              <g className="obie-front-look">
                <Eye cx={68} cy={60} rx={4.4} ry={5.1} />
                <Eye cx={92} cy={60} rx={4.4} ry={5.1} />
              </g>
            </g>
            {/* Wide, surprised eyes — shown only during the surprise act. */}
            <g className="obie-front-eye-wide" opacity={0}>
              <circle cx={68} cy={59.5} r={6.2} fill="#1C110C" />
              <circle cx={70} cy={57.2} r={2} fill="#fff" />
              <circle cx={66.3} cy={61.6} r={0.9} fill="#fff" opacity={0.8} />
              <circle cx={92} cy={59.5} r={6.2} fill="#1C110C" />
              <circle cx={94} cy={57.2} r={2} fill="#fff" />
              <circle cx={90.3} cy={61.6} r={0.9} fill="#fff" opacity={0.8} />
            </g>
            {/* Sleepy, half-shut eyes — the sleepy mood. */}
            <g className="obie-front-eye-sleepy" opacity={0}>
              <path d="M63.5 60 Q68 63.5 72.5 60" fill="none" stroke="#1C110C" strokeWidth={2.2} strokeLinecap="round" />
              <path d="M87.5 60 Q92 63.5 96.5 60" fill="none" stroke="#1C110C" strokeWidth={2.2} strokeLinecap="round" />
            </g>
            {/* Happy closed eyes, shown only while cheering. */}
            <g className="obie-front-eye-smile" opacity={0}>
              <path d="M63.5 61 Q68 55.5 72.5 61" fill="none" stroke="#1C110C" strokeWidth={2.2} strokeLinecap="round" />
              <path d="M87.5 61 Q92 55.5 96.5 61" fill="none" stroke="#1C110C" strokeWidth={2.2} strokeLinecap="round" />
            </g>
          </g>
          <ellipse cx={80} cy={70} rx={4.6} ry={3.4} fill="#24120C" />
          <ellipse cx={78.8} cy={68.9} rx={1.4} ry={0.9} fill="#fff" opacity={0.7} />
          <path d="M80 73.3 v2.4" stroke={LINE} strokeWidth={1.3} strokeLinecap="round" />
          <g className="obie-front-mouth">
            <path
              d="M74.5 75.7 Q77.3 79 80 75.7 Q82.7 79 85.5 75.7"
              fill="none"
              stroke={LINE}
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M77.5 77.5 Q80 83 82.5 77.5 Z" fill="#E46A6A" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          </g>
          {/* A small round "o" — the surprise act. */}
          <ellipse className="obie-front-mouth-o" cx={80} cy={79} rx={2.6} ry={3.2} fill="#7A2A20" stroke={LINE} strokeWidth={1.1} opacity={0} />
          <circle cx={80} cy={98} r={3.4} fill="#E3B341" stroke={LINE} strokeWidth={1.3} />
          {/* where the ears hang over the head */}
          <Shade cx={57} cy={60} rx={7} ry={15} o={0.26} />
          <Shade cx={103} cy={60} rx={7} ry={15} o={0.26} />
          <Ear side="l" />
          <Ear side="r" />
          <ObieFace view="front" />
          <SeasonHead view="front" />
          </g>
        </g>
        {children}
      </g>
    </svg>
  );
}
