import { LINE, pivot } from "@/components/ObieRig";

/**
 * A present held in front of Obie — drawn in ObieFront's own coordinates and
 * line weight, and passed to it as children so it moves with him inside the
 * hop (the same way ObieWriting's notebook does).
 *
 * Big enough to cover his body from the collar down, so it reads as held in
 * front of him without drawing paws (drawn paws on the corners looked stuck
 * on). Shown a little in perspective — a front face, a darker right side and
 * a lid with a top — with a ribbon that runs over the lid and a two-loop bow.
 *
 * The lid is its own group (.obie-gift-lid) so the unwrapping can throw it up
 * and off; the box shakes as a whole (.obie-gift-box). See "Obie's present"
 * and "The full-screen gift" in globals.css.
 */
const FRONT = "#F6E7CC";
const SHADE = "#E8D2AC";
const SIDE = "#D8BB8C";
const TOP = "#FBF1DE";
const RIBBON = "#2E6B47";
const RIBBON_DARK = "#22523A";

export function ObieGiftBox() {
  return (
    <g className="obie-gift-box" style={pivot(80, 160)}>
      {/* Sits 4 units low so the bow clears his mouth. */}
      <g transform="translate(0 4)">
      {/* Box body: right side, then front face. */}
      <path d="M118 106 L128 99 L128 150 L118 157 Z" fill={SIDE} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      <rect x={42} y={106} width={76} height={51} rx={3} fill={FRONT} stroke={LINE} strokeWidth={2} />
      {/* Soft shading under the lid and a light stripe on the left. */}
      <rect x={43} y={107} width={74} height={6} fill={SHADE} opacity={0.8} />
      <rect x={47} y={115} width={4} height={36} rx={2} fill="#fff" opacity={0.45} />
      {/* Ribbon down the front and the side. */}
      <rect x={74} y={106} width={12} height={51} fill={RIBBON} stroke={LINE} strokeWidth={1.6} />
      <rect x={76.5} y={107} width={2.5} height={49} fill="#fff" opacity={0.18} />
      <path d="M121 104 L125 101 L125 152 L121 155 Z" fill={RIBBON_DARK} opacity={0.85} />

      <g className="obie-gift-lid" style={pivot(80, 100)}>
        {/* Lid: top face, right side, front face. */}
        <path d="M38 94 L48 86 L132 86 L122 94 Z" fill={TOP} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
        <path d="M122 94 L132 86 L132 99 L122 108 Z" fill={SIDE} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
        <rect x={38} y={94} width={84} height={14} rx={2.5} fill={FRONT} stroke={LINE} strokeWidth={2} />
        {/* Ribbon over the lid: front, top. */}
        <rect x={73} y={94} width={14} height={14} fill={RIBBON} stroke={LINE} strokeWidth={1.6} />
        <path d="M73 94 L83 86 L97 86 L87 94 Z" fill={RIBBON} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
        {/* Bow: two loops with their inner shade, two tails, a knot. */}
        <path d="M84 89 C73 74 58 79 64 88 C67 92 77 92 84 89 Z" fill={RIBBON} stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M84 89 C74 82 67 84 69 87.5" fill="none" stroke={RIBBON_DARK} strokeWidth={2} strokeLinecap="round" />
        <path d="M86 89 C97 74 112 79 106 88 C103 92 93 92 86 89 Z" fill={RIBBON} stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M86 89 C96 82 103 84 101 87.5" fill="none" stroke={RIBBON_DARK} strokeWidth={2} strokeLinecap="round" />
        <path d="M83 91 L77 103 L81 102 L83 106 L85.5 92 Z" fill={RIBBON_DARK} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
        <path d="M87 91 L93 103 L89 102 L87 106 L84.5 92 Z" fill={RIBBON_DARK} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
        <ellipse cx={85} cy={89.5} rx={4.2} ry={3.4} fill={RIBBON} stroke={LINE} strokeWidth={1.6} />
        <ellipse cx={83.8} cy={88.4} rx={1.4} ry={0.9} fill="#fff" opacity={0.35} />
      </g>
      </g>
    </g>
  );
}
