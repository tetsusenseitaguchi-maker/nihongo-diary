import type { CSSProperties } from "react";
import { ObieFace, SeasonHead, SeasonNeck } from "@/components/ObieSeason";

/**
 * Obie on the walk, drawn as vector parts instead of a two-frame sprite.
 *
 * Legs, body, head, ears and tail are separate groups, each with its own pivot,
 * so globals.css can move them independently: a stride, a bob on each step, a
 * nod, an ear flopping a beat behind, a tail. Nothing swaps frames, so he is
 * smooth at any size. Designed in docs/obie-walk-prototype.html.
 *
 * A server component with no script. All motion is CSS keyed off
 * [data-walk-arrive] (set by WalkArrival) — see "Obie's rig" in globals.css.
 * Decorative: the meaning is in the words beside him, so aria-hidden.
 *
 * Drawn facing right, the way the road runs — no mirroring needed.
 *
 * ── Coordinates ───────────────────────────────────────────────────────────
 * Scene units, as in the prototype: the feet rest on y≈141 and the body's
 * centre is about x=100. At the walk's size one unit is 0.4786px (the
 * prototype's 46-unit footprint gap drawn at the walk's 22px STEP), which
 * makes him 56px tall from the top of his head to his paws.
 */

/** Obie's palette, shared with ObieFront. */
export const FUR = "#B5401F";
export const FUR_FAR = "#93321A";
export const FUR_HI = "#C9572F";
export const FUR_DEEP = "#8C2C14";
export const EAR = "#A6391B";
export const EAR_FAR = "#8A2F16";
export const LINE = "#56261A";
/** Collar outline: the collar's own green, deepened (not the fur's brown). */
export const COLLAR_LINE = "#1E4A33";

/** a → b by t (hex colours). */
function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, "0")}`;
}
/** A shape's outline in its own colour, deepened — the way an illustrator
 *  inks colour art, softer than one dark line everywhere. */
export function lineFor(fill: string): string {
  return /^#[0-9a-f]{6}$/i.test(fill) ? mix(fill, "#2A0A03", 0.62) : LINE;
}

/** The visible box, in scene units: tail tip to far ear, head top to shadow. */
export const RIG_VIEW = { x: 40, y: 22, w: 144, h: 125 } as const;
/** Scene units to px at the walk's size. */
export const RIG_SCALE = 0.4786;
/** Where his paws touch the ground and the middle of his body, in scene units. */
export const RIG_FEET_Y = 141;
export const RIG_CENTRE_X = 100;

/** [cx, cy, r] for a circle, or [cx, cy, r, rx, ry] for an ellipse. */
export type Part = readonly [number, number, number, number?, number?];

/**
 * An ellipse ringed with small circles: a soft, scalloped, fluffy edge.
 * `rot` turns the ring so neighbouring puffs do not line up.
 */
export function fluff(cx: number, cy: number, rx: number, ry: number, n: number, r: number, rot = 0): Part[] {
  const out: Part[] = [[cx, cy, Math.min(rx, ry) - 1, rx - 1, ry - 1]];
  for (let k = 0; k < n; k++) {
    const a = rot + (Math.PI * 2 * k) / n;
    out.push([
      Math.round((cx + (rx - r * 0.75) * Math.cos(a)) * 10) / 10,
      Math.round((cy + (ry - r * 0.75) * Math.sin(a)) * 10) / 10,
      r,
    ]);
  }
  // Softer seams (2026-12-07): a smaller circle tucked into each notch
  // between two bumps turns the sharp "V" there into a gentle dip, so the
  // outline reads as soft fur rather than a row of coins.
  for (let k = 0; k < n; k++) {
    const a = rot + (Math.PI * 2 * (k + 0.5)) / n;
    const rr = r * 0.78;
    out.push([
      Math.round((cx + (rx - r * 0.98) * Math.cos(a)) * 10) / 10,
      Math.round((cy + (ry - r * 0.98) * Math.sin(a)) * 10) / 10,
      rr,
    ]);
  }
  return out;
}

function Shape({ part, fill, grow }: { part: Part; fill: string; grow: number }) {
  const [x, y, r, ex, ey] = part;
  return ex !== undefined && ey !== undefined ? (
    <ellipse cx={x} cy={y} rx={ex + grow} ry={ey + grow} fill={fill} />
  ) : (
    <circle cx={x} cy={y} r={r + grow} fill={fill} />
  );
}

/**
 * A union of circles with one outline round the outside: every outline shape
 * first, then every fill shape on top, so inner seams never show.
 */
export function Blob({ parts, fill, w }: { parts: Part[]; fill: string; w?: number }) {
  // Bounding box of the whole blob, for one soft light across it.
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y, r, ex, ey] of parts) {
    const rx = ex ?? r, ry = ey ?? r;
    x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx);
    y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry);
  }
  const bw = x1 - x0, bh = y1 - y0;
  // Line weight follows size, as an illustrator's would: the big shapes that
  // make the silhouette (head, body) get a firm line, small inner ones
  // (muzzle, paws, legs) a lighter one — so the figure reads at a glance.
  const big = Math.max(bw, bh);
  const line = w ?? (big >= 40 ? 2.4 : big >= 26 ? 1.9 : 1.5);
  let h = 7;
  for (const p of parts) for (const v of p) h = (Math.imul(h, 31) + Math.round((v ?? 0) * 10)) | 0;
  const id = `ob${(h >>> 0).toString(36)}`;
  return (
    <g>
      {parts.map((p, i) => (
        <Shape key={`o${i}`} part={p} fill={lineFor(fill)} grow={line} />
      ))}
      {parts.map((p, i) => (
        <Shape key={`f${i}`} part={p} fill={fill} grow={0} />
      ))}
      {/* Volume: one soft light from the upper left and a little shade toward
          the lower right across the whole blob (clipped to its shape, so the
          curls don't each get their own and nothing stacks at the seams). */}
      <defs>
        <radialGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" cx={x0 + bw * 0.36} cy={y0 + bh * 0.28} r={Math.max(bw, bh) * 0.8}>
          <stop offset="0" stopColor="#FFE9D6" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#FFE9D6" stopOpacity="0" />
          <stop offset="0.66" stopColor="#3A0F05" stopOpacity="0" />
          <stop offset="1" stopColor="#3A0F05" stopOpacity="0.26" />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          {parts.map((p, i) => (
            <Shape key={`c${i}`} part={p} fill="#fff" grow={0} />
          ))}
        </clipPath>
      </defs>
      {/* clipPath, not mask: same edge for a solid union, and much cheaper to
          repaint while Obie moves. */}
      <rect x={x0} y={y0} width={bw} height={bh} fill={`url(#${id}-g)`} clipPath={`url(#${id}-c)`} />
    </g>
  );
}

export function Curls({ at, color = FUR_DEEP }: { at: [number, number][]; color?: string }) {
  return (
    <>
      {at.map(([x, y]) => (
        <path
          key={`${x},${y}`}
          d={`M${x} ${y} a2.6 2.6 0 1 1 4.4 .9`}
          fill="none"
          stroke={color}
          strokeWidth={1}
          strokeLinecap="round"
          opacity={0.38}
        />
      ))}
    </>
  );
}

/**
 * A soft contact shadow where one part tucks under another (chin over chest,
 * ear over head, legs against the body) — depth, so the parts don't read as
 * stickers laid side by side.
 */
export function Shade({ cx, cy, rx, ry, o = 0.28 }: { cx: number; cy: number; rx: number; ry: number; o?: number }) {
  const id = `sh${Math.round(cx * 10)}-${Math.round(cy * 10)}-${Math.round(rx * 10)}`;
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#2A0A03" stopOpacity={o} />
          <stop offset="1" stopColor="#2A0A03" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} />
    </>
  );
}

/**
 * Obie's eye: deep brown-black, a warm glint of brown low in the eye (light
 * coming through), one bright catchlight and a small second one.
 */
export function Eye({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#1C110C" />
      <ellipse cx={cx - rx * 0.1} cy={cy + ry * 0.42} rx={rx * 0.62} ry={ry * 0.36} fill="#6B3420" opacity={0.6} />
      <circle cx={cx + rx * 0.34} cy={cy - ry * 0.36} r={rx * 0.34} fill="#fff" opacity={0.95} />
      <circle cx={cx - rx * 0.36} cy={cy + ry * 0.34} r={rx * 0.15} fill="#fff" opacity={0.8} />
    </g>
  );
}

export function Glow({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  // A soft sheen: brightest in the middle, fading to nothing at the edge.
  const id = `gl${Math.round(cx * 10)}-${Math.round(cy * 10)}-${Math.round(rx * 10)}`;
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#FFD9B8" stopOpacity="0.22" />
          <stop offset="0.55" stopColor={FUR_HI} stopOpacity="0.18" />
          <stop offset="1" stopColor={FUR_HI} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx * 1.25} ry={ry * 1.3} fill={`url(#${id})`} />
    </>
  );
}

/** A pivot in scene units. transform-box: view-box is set in globals.css. */
export const pivot = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

/** A short, chunky leg: two fluffy puffs and a round paw. a / b are the two diagonal pairs. */
function Leg({ x, pair, fill, extra = "" }: { x: number; pair: "a" | "b"; fill: string; extra?: string }) {
  return (
    <g className={`obie-rig-leg obie-rig-leg-${pair} ${extra}`} style={pivot(x, 110)}>
      <Blob parts={[[x, 114, 10], [x, 124, 9.5], ...fluff(x + 1.5, 133.5, 10.5, 7.5, 6, 4)]} fill={fill} />
    </g>
  );
}

export function ObieRig({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const { x, y, w, h } = RIG_VIEW;
  return (
    <svg
      aria-hidden
      focusable="false"
      className={`obie-rig ${className}`}
      // visible: the hop lifts him above the top of his own box.
      style={{ overflow: "visible", ...style }}
      width={Math.round(w * RIG_SCALE)}
      height={Math.round(h * RIG_SCALE)}
      viewBox={`${x} ${y} ${w} ${h}`}
      // When a caller sizes him into a square box (the dashboard), paws stay on the bottom edge.
      preserveAspectRatio="xMidYMax meet"
    >
      <ellipse className="obie-rig-shadow" cx={100} cy={143} rx={36} ry={4} fill={LINE} opacity={0.14} style={pivot(100, 143)} />
      <g className="obie-rig-hopper" style={pivot(100, 142)}>
        {/* Far legs, behind the body. */}
        <Leg x={76} pair="a" fill={FUR_FAR} />
        <Leg x={112} pair="b" fill={FUR_FAR} />

        <g className="obie-rig-bob">
          <g className="obie-rig-tail" style={pivot(70, 94)}>
            <Blob parts={[[66, 90, 5], [61, 85, 5], ...fluff(56, 76, 11, 11, 8, 4.5)]} fill={FUR} />
            <Glow cx={53} cy={72} rx={4.5} ry={3.5} />
          </g>
          <Blob parts={fluff(98, 100, 32, 23, 14, 7, 0.2)} fill={FUR} />
          <Glow cx={94} cy={88} rx={16} ry={6} />
          <Curls at={[[80, 96], [96, 104], [110, 94], [88, 88]]} />
          {/* under the chin, where the head overhangs the body */}
          <Shade cx={124} cy={90} rx={17} ry={8} o={0.3} />
          {/* where the near legs meet the body */}
          <Shade cx={86} cy={113} rx={9} ry={5} o={0.24} />
          <Shade cx={122} cy={111} rx={9} ry={5} o={0.24} />
        </g>

        {/* Near legs, in front of the body. */}
        <Leg x={86} pair="b" fill={FUR} />
        <Leg x={122} pair="a" fill={FUR} extra="obie-rig-leg-front" />

        <g className="obie-rig-bob">
          <g className="obie-rig-head" style={pivot(130, 84)}>
            {/* Far ear, peeking out behind the head. */}
            <g className="obie-rig-ear" style={pivot(160, 46)}>
              <Blob parts={fluff(165, 64, 9, 15, 8, 4.5)} fill={EAR_FAR} />
            </g>
            {/* Neck, so no background shows between chin and collar. */}
            <Blob parts={[[128, 84, 12], [144, 84, 11], [154, 80, 8]]} fill={FUR} />
            <path d="M116 84 Q134 97 156 85" fill="none" stroke={COLLAR_LINE} strokeWidth={8.6} strokeLinecap="round" />
            <path d="M116 84 Q134 97 156 85" fill="none" stroke="#2E6B47" strokeWidth={5} strokeLinecap="round" />
            <SeasonNeck view="side" />
            <Blob parts={fluff(138, 56, 28, 27, 16, 7, 0.1)} fill={FUR} />
            <Glow cx={132} cy={40} rx={13} ry={6} />
            <Curls at={[[126, 38], [140, 34], [120, 54]]} />
            <ellipse cx={133} cy={69} rx={4.6} ry={2.8} fill="#F08C7A" opacity={0.5} />
            <ellipse cx={164.5} cy={66.5} rx={3.2} ry={2.3} fill="#F08C7A" opacity={0.5} />
            {/* Muzzle. */}
            <Blob parts={fluff(150, 74, 13, 9.5, 9, 4)} fill={FUR_HI} />
            <g className="obie-rig-eye" style={pivot(148, 60)}>
              <Eye cx={139} cy={61} rx={4.4} ry={5} />
              <Eye cx={158} cy={59.5} rx={3.9} ry={4.6} />
            </g>
            <ellipse cx={151.5} cy={70} rx={4.4} ry={3.3} fill="#24120C" />
            <ellipse cx={150.4} cy={68.9} rx={1.4} ry={0.9} fill="#fff" opacity={0.7} />
            <path d="M151.5 73.2 v2.4" stroke={LINE} strokeWidth={1.3} strokeLinecap="round" />
            <path
              d="M146 75.6 Q148.8 79 151.5 75.6 Q154.2 79 157 75.6"
              fill="none"
              stroke={LINE}
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M149 77.4 Q151.5 83 154 77.4 Z" fill="#E46A6A" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
            {/* Collar tag. */}
            <circle cx={138} cy={94} r={3.4} fill="#E3B341" stroke={LINE} strokeWidth={1.3} />
            <Shade cx={118} cy={58} rx={7} ry={14} o={0.26} />
            {/* Near ear, hanging over the side of the head. */}
            <g className="obie-rig-ear" style={pivot(118, 44)}>
              <Blob parts={fluff(115, 66, 12, 19, 10, 5.5)} fill={EAR} />
              <Glow cx={113} cy={57} rx={5} ry={7} />
              <Curls at={[[111, 64], [116, 74]]} color="#7E2A12" />
            </g>
            <ObieFace view="side" />
            <SeasonHead view="side" />
          </g>
        </g>
      </g>
    </svg>
  );
}
