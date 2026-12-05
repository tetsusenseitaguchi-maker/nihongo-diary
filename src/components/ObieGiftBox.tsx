import { Blob, FUR, LINE, fluff, pivot } from "@/components/ObieRig";

/**
 * A present held against Obie's chest — drawn in ObieFront's own coordinates
 * and line weight, and passed to it as children, so it sits in his paws
 * inside the hop and moves with him (the same way ObieWriting's notebook does).
 *
 * The lid is its own group (.obie-gift-lid) so the unwrapping can throw it up
 * and off; the box shakes as a whole (.obie-gift-box), and in the full-screen
 * reveal he lifts it up toward you (.gift-offer). His front paws hold it from
 * underneath, so they travel with it. See "Obie's present" in globals.css.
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
      {/* His front paws, holding the box from underneath at both corners. */}
      <Blob parts={fluff(60, 151, 8, 5.5, 6, 3.4)} fill={FUR} />
      <Blob parts={fluff(100, 151, 8, 5.5, 6, 3.4)} fill={FUR} />
      <path d="M57.5 152 v2.6 M60.5 151.6 v3 M63.5 152 v2.6 M97.5 152 v2.6 M100.5 151.6 v3 M103.5 152 v2.6" stroke={LINE} strokeWidth={0.9} strokeLinecap="round" opacity={0.5} />
    </g>
  );
}
