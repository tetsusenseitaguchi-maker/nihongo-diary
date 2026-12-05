import { LINE, pivot } from "@/components/ObieRig";

/**
 * A present held against Obie's chest — drawn in ObieFront's own coordinates
 * and line weight, and passed to it as children, so it sits in his paws
 * inside the hop and moves with him (the same way ObieWriting's notebook does).
 *
 * The lid is its own group (.obie-gift-lid) so the unwrapping can throw it up
 * and off; the box shakes as a whole (.obie-gift-box). See "Obie's present"
 * in globals.css.
 */
const BOX = "#F3E3C8";
const BOX_SHADE = "#E2CCA6";
const RIBBON = "#2E6B47";

export function ObieGiftBox() {
  return (
    <g className="obie-gift-box" style={pivot(80, 150)}>
      {/* Box */}
      <rect x={57} y={118} width={46} height={34} rx={4} fill={BOX} stroke={LINE} strokeWidth={2} />
      <rect x={57} y={118} width={46} height={7} fill={BOX_SHADE} opacity={0.7} />
      <rect x={76} y={118} width={8} height={34} fill={RIBBON} stroke={LINE} strokeWidth={1.4} />
      {/* Lid with the bow on top */}
      <g className="obie-gift-lid" style={pivot(80, 116)}>
        <rect x={53} y={108} width={54} height={12} rx={3.5} fill={BOX} stroke={LINE} strokeWidth={2} />
        <rect x={76} y={108} width={8} height={12} fill={RIBBON} stroke={LINE} strokeWidth={1.4} />
        <path d="M80 108 C70 96 62 101 67 106 C70 109 76 109 80 108Z" fill={RIBBON} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M80 108 C90 96 98 101 93 106 C90 109 84 109 80 108Z" fill={RIBBON} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
        <circle cx={80} cy={107} r={2.8} fill={RIBBON} stroke={LINE} strokeWidth={1.4} />
      </g>
    </g>
  );
}
