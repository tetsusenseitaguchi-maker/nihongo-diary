import type React from "react";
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
function SeasonNeckItem({ view }: { view: "side" | "front" }) {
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
function SeasonHeadItem({ view }: { view: "side" | "front" }) {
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


/* ── Obie's wardrobe (2026-12-03) ────────────────────────────────────────
   Outfits unlocked by places on the walk (lib/wardrobe.ts). Every Obie draws
   every outfit, hidden; CSS shows the one chosen (html[data-outfit], set from
   localStorage before the page paints — see app/layout.tsx), or the seasonal
   one when nothing is chosen. Drawing them all keeps server and client markup
   identical: the choice lives on this device, never in the render. */

type View = "side" | "front";

const NECK_C: Record<View, [number, number]> = { side: [136, 91], front: [80, 97] };
const HEAD: Record<View, [number, number]> = { side: [138, 37], front: [80, 36] };

function Bandana({ view }: { view: View }) {
  const [cx, cy] = NECK_C[view];
  return (
    <g>
      <path d={`M${cx - 20} ${cy - 6} Q${cx} ${cy + 4} ${cx + 20} ${cy - 6} L${cx + 2} ${cy + 16} Z`} fill="#3E8E6A" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      {[-9, 0, 9].map((dx) => (
        <circle key={dx} cx={cx + dx} cy={cy + 2 + Math.abs(dx) / -3} r={1.6} fill="#FBF4E4" />
      ))}
    </g>
  );
}

function BowTie({ view }: { view: View }) {
  const [cx, cy] = NECK_C[view];
  const y = cy + 2;
  return (
    <g>
      <path d={`M${cx} ${y} L${cx - 13} ${y - 7} L${cx - 13} ${y + 7} Z`} fill="#D6493A" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
      <path d={`M${cx} ${y} L${cx + 13} ${y - 7} L${cx + 13} ${y + 7} Z`} fill="#D6493A" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
      <rect x={cx - 3.5} y={y - 4} width={7} height={8} rx={2} fill="#B8362A" stroke={LINE} strokeWidth={1.6} />
    </g>
  );
}

function Beret({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  return (
    <g>
      <ellipse cx={hx + 2} cy={hy - 3} rx={22} ry={9} fill="#2F3E5C" stroke={LINE} strokeWidth={2} transform={`rotate(-10 ${hx} ${hy})`} />
      <path d={`M${hx + 2} ${hy - 12} q1 -5 4 -6`} stroke={LINE} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </g>
  );
}

function Cap({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  const brim = view === "side" ? `M${hx + 10} ${hy + 1} Q${hx + 30} ${hy - 1} ${hx + 34} ${hy + 4} Q${hx + 22} ${hy + 6} ${hx + 8} ${hy + 4} Z` : `M${hx - 20} ${hy + 1} Q${hx} ${hy + 9} ${hx + 20} ${hy + 1} Q${hx} ${hy + 4} ${hx - 20} ${hy + 1} Z`;
  return (
    <g>
      <path d={`M${hx - 17} ${hy + 2} Q${hx - 16} ${hy - 17} ${hx} ${hy - 17} Q${hx + 16} ${hy - 17} ${hx + 17} ${hy + 2} Z`} fill="#3E7CC9" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      <path d={brim} fill="#2D5E9E" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={hx} cy={hy - 17} r={2} fill="#FBF4E4" stroke={LINE} strokeWidth={1} />
    </g>
  );
}

function Crown({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  const y = hy - 2;
  return (
    <g>
      <path d={`M${hx - 15} ${y} L${hx - 17} ${y - 15} L${hx - 7} ${y - 7} L${hx} ${y - 18} L${hx + 7} ${y - 7} L${hx + 17} ${y - 15} L${hx + 15} ${y} Z`} fill="#F2C14E" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={hx} cy={y - 5} r={2.4} fill="#D6493A" stroke={LINE} strokeWidth={1} />
      <circle cx={hx - 9} cy={y - 4} r={1.6} fill="#3E8E6A" />
      <circle cx={hx + 9} cy={y - 4} r={1.6} fill="#3E7CC9" />
    </g>
  );
}

function Scarf({ view }: { view: View }) {
  const d = view === "side" ? "M114 84 Q134 99 158 85" : "M56 89 Q80 104 104 89";
  const tail = view === "side" ? "M122 90 L118 110 L127 111 L129 92 Z" : "M66 95 L61 117 L70 119 L74 97 Z";
  return (
    <g>
      <path d={d} fill="none" stroke={LINE} strokeWidth={12} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#D6493A" strokeWidth={8.4} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#FBF4E4" strokeWidth={8.4} strokeDasharray="2 9" />
      <path d={tail} fill="#D6493A" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
    </g>
  );
}

function Blossom({ view }: { view: View }) {
  const [fx, fy] = view === "side" ? [152, 32] : [101, 34];
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={fx} cy={fy - 4.2} rx={3.4} ry={4.6} transform={`rotate(${a} ${fx} ${fy})`} fill="#F6B8C8" stroke={LINE} strokeWidth={1.3} />
      ))}
      <circle cx={fx} cy={fy} r={2.2} fill="#F2C14E" stroke={LINE} strokeWidth={1} />
    </g>
  );
}

function Leaf({ view }: { view: View }) {
  const [fx, fy] = view === "side" ? [152, 32] : [101, 34];
  return (
    <g transform={`translate(${fx} ${fy}) rotate(-18) scale(0.55)`}>
      <path d="M0 -16 L4 -7 L13 -10 L9 -2 L16 2 L7 4 L9 13 L1 7 L0 16 L-1 7 L-9 13 L-7 4 L-16 2 L-9 -2 L-13 -10 L-4 -7 Z" fill="#D9572B" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M0 -10 V16" stroke="#9E3A17" strokeWidth={1.6} />
    </g>
  );
}

function StrawHat({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  return (
    <g>
      <ellipse cx={hx} cy={hy + 2} rx={37} ry={8.5} fill="#E8C27A" stroke={LINE} strokeWidth={2} />
      <path d={`M${hx - 18} ${hy + 1} Q${hx - 17} ${hy - 19} ${hx} ${hy - 19} Q${hx + 17} ${hy - 19} ${hx + 18} ${hy + 1} Z`} fill="#EFCF8C" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M${hx - 17.5} ${hy - 4} Q${hx} ${hy - 1} ${hx + 17.5} ${hy - 4}`} fill="none" stroke="#D6493A" strokeWidth={4} />
    </g>
  );
}


/* ── From Obie's gift box (2026-12-05, lib/gifts.ts) ───────────────────────── */

function Ribbon({ view }: { view: View }) {
  const [fx, fy] = view === "side" ? [150, 31] : [100, 33];
  return (
    <g>
      <path d={`M${fx} ${fy} L${fx - 11} ${fy - 8} Q${fx - 14} ${fy} ${fx - 11} ${fy + 8} Z`} fill="#E86A8E" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
      <path d={`M${fx} ${fy} L${fx + 11} ${fy - 8} Q${fx + 14} ${fy} ${fx + 11} ${fy + 8} Z`} fill="#E86A8E" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
      <path d={`M${fx - 9} ${fy - 4} Q${fx - 6} ${fy} ${fx - 9} ${fy + 4}`} fill="none" stroke="#C24C70" strokeWidth={1.4} strokeLinecap="round" />
      <path d={`M${fx + 9} ${fy - 4} Q${fx + 6} ${fy} ${fx + 9} ${fy + 4}`} fill="none" stroke="#C24C70" strokeWidth={1.4} strokeLinecap="round" />
      <ellipse cx={fx} cy={fy} rx={3.4} ry={4} fill="#D9557B" stroke={LINE} strokeWidth={1.6} />
    </g>
  );
}

function Beanie({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  return (
    <g>
      <path d={`M${hx - 22} ${hy + 6} Q${hx - 22} ${hy - 20} ${hx} ${hy - 20} Q${hx + 22} ${hy - 20} ${hx + 22} ${hy + 6} Z`} fill="#E0A53A" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      {[-12, -4, 4, 12].map((dx) => (
        <path key={dx} d={`M${hx + dx} ${hy - 14 + Math.abs(dx) / 3} V${hy + 1}`} stroke="#C58A24" strokeWidth={1.6} strokeLinecap="round" />
      ))}
      <rect x={hx - 24} y={hy + 1} width={48} height={8} rx={4} fill="#C9502F" stroke={LINE} strokeWidth={1.8} />
      <circle cx={hx} cy={hy - 22} r={5.5} fill="#FBF4E4" stroke={LINE} strokeWidth={1.8} />
    </g>
  );
}

function PartyHat({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  const tip = view === "side" ? [hx + 6, hy - 34] : [hx + 4, hy - 34];
  return (
    <g>
      <path d={`M${hx - 13} ${hy + 2} L${tip[0]} ${tip[1]} L${hx + 15} ${hy + 2} Z`} fill="#4B8FD6" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M${hx - 8} ${hy - 9} L${hx + 11} ${hy - 7} M${hx - 3} ${hy - 20} L${hx + 8} ${hy - 19}`} stroke="#F5D46B" strokeWidth={3} strokeLinecap="round" />
      <circle cx={tip[0]} cy={tip[1] - 2} r={3.6} fill="#E86A8E" stroke={LINE} strokeWidth={1.6} />
      <ellipse cx={hx + 1} cy={hy + 2} rx={15} ry={3} fill="#3B76B5" stroke={LINE} strokeWidth={1.6} />
    </g>
  );
}

function ChefHat({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  return (
    <g>
      <rect x={hx - 15} y={hy - 9} width={30} height={12} rx={2} fill="#FFFFFF" stroke={LINE} strokeWidth={2} />
      <circle cx={hx - 11} cy={hy - 15} r={8} fill="#FFFFFF" stroke={LINE} strokeWidth={2} />
      <circle cx={hx + 11} cy={hy - 15} r={8} fill="#FFFFFF" stroke={LINE} strokeWidth={2} />
      <circle cx={hx} cy={hy - 21} r={10} fill="#FFFFFF" stroke={LINE} strokeWidth={2} />
      <rect x={hx - 14} y={hy - 10} width={28} height={6} fill="#FFFFFF" />
      <path d={`M${hx - 15} ${hy - 1} H${hx + 15}`} stroke="#E8E2D4" strokeWidth={2} />
    </g>
  );
}

function Headphones({ view }: { view: View }) {
  if (view === "side") {
    return (
      <g>
        <path d="M112 52 Q120 18 150 22" fill="none" stroke={LINE} strokeWidth={7} strokeLinecap="round" />
        <path d="M112 52 Q120 18 150 22" fill="none" stroke="#3A3F4B" strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={114} cy={58} rx={8} ry={10} fill="#E0915C" stroke={LINE} strokeWidth={2} />
        <ellipse cx={114} cy={58} rx={4} ry={5.5} fill="#B86E3E" />
      </g>
    );
  }
  return (
    <g>
      <path d="M52 52 Q54 18 80 17 Q106 18 108 52" fill="none" stroke={LINE} strokeWidth={7} strokeLinecap="round" />
      <path d="M52 52 Q54 18 80 17 Q106 18 108 52" fill="none" stroke="#3A3F4B" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={50} cy={58} rx={8} ry={10.5} fill="#E0915C" stroke={LINE} strokeWidth={2} />
      <ellipse cx={110} cy={58} rx={8} ry={10.5} fill="#E0915C" stroke={LINE} strokeWidth={2} />
    </g>
  );
}

function Bunny({ view }: { view: View }) {
  const [hx, hy] = HEAD[view];
  const ears = view === "side" ? [[hx - 4, -8], [hx + 8, 6]] : [[hx - 10, -12], [hx + 10, 12]];
  return (
    <g>
      {ears.map(([x, r]) => (
        <g key={x} transform={`rotate(${r} ${x} ${hy})`}>
          <ellipse cx={x} cy={hy - 16} rx={6.5} ry={17} fill="#FFFFFF" stroke={LINE} strokeWidth={2} />
          <ellipse cx={x} cy={hy - 15} rx={3.2} ry={12} fill="#F6B8C8" />
        </g>
      ))}
      <path d={`M${hx - 17} ${hy + 1} Q${hx} ${hy - 6} ${hx + 17} ${hy + 1}`} fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${hx - 17} ${hy + 1} Q${hx} ${hy - 6} ${hx + 17} ${hy + 1}`} fill="none" stroke="#F6B8C8" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
}

function Sunflower({ view }: { view: View }) {
  const [fx, fy] = view === "side" ? [151, 31] : [101, 33];
  return (
    <g>
      {Array.from({ length: 10 }, (_, k) => k * 36).map((a) => (
        <ellipse key={a} cx={fx} cy={fy - 6} rx={2.8} ry={5.2} transform={`rotate(${a} ${fx} ${fy})`} fill="#F5C933" stroke={LINE} strokeWidth={1.2} />
      ))}
      <circle cx={fx} cy={fy} r={4.2} fill="#7A4A22" stroke={LINE} strokeWidth={1.3} />
      <circle cx={fx - 1.2} cy={fy - 1.2} r={1} fill="#A06A3A" />
    </g>
  );
}

function Bell({ view }: { view: View }) {
  const [cx, cy] = NECK_C[view];
  const y = cy + 3;
  return (
    <g>
      <path d={`M${cx - 6.5} ${y + 4} Q${cx - 6.5} ${y - 6} ${cx} ${y - 6.5} Q${cx + 6.5} ${y - 6} ${cx + 6.5} ${y + 4} L${cx + 8} ${y + 6} H${cx - 8} Z`} fill="#F2C14E" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
      <path d={`M${cx - 6} ${y + 1} H${cx + 6}`} stroke="#C99A2E" strokeWidth={1.4} />
      <circle cx={cx} cy={y + 7.5} r={1.8} fill="#8C6A1F" stroke={LINE} strokeWidth={1} />
      <ellipse cx={cx - 2.4} cy={y - 2.5} rx={1.4} ry={2} fill="#fff" opacity={0.6} />
    </g>
  );
}

function Necktie({ view }: { view: View }) {
  const [cx, cy] = NECK_C[view];
  const len = view === "side" ? 16 : 26;
  return (
    <g>
      <path d={`M${cx - 4.5} ${cy - 2} L${cx + 4.5} ${cy - 2} L${cx + 3} ${cy + 4} L${cx - 3} ${cy + 4} Z`} fill="#3E5FA8" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={`M${cx - 3} ${cy + 4} L${cx + 3} ${cy + 4} L${cx + 6} ${cy + len} L${cx} ${cy + len + 5} L${cx - 6} ${cy + len} Z`} fill="#4A6FBE" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={`M${cx - 4} ${cy + 10} L${cx + 4.5} ${cy + 15} M${cx - 5} ${cy + 18} L${cx + 5.5} ${cy + 23}`} stroke="#F5D46B" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

/* Glasses: the face slot (worn with any outfit). Lenses over the eyes —
   front: (68, 60) and (92, 60); side: (139, 61) and (158, 59.5). */
const EYES: Record<View, [[number, number], [number, number]]> = {
  front: [[68, 60], [92, 60]],
  side: [[139, 61], [158, 59.5]],
};

function Temple({ view }: { view: View }) {
  return view === "side" ? <path d="M133 60 L120 57" stroke={LINE} strokeWidth={1.8} strokeLinecap="round" /> : null;
}

function RoundGlasses({ view }: { view: View }) {
  const [[ax, ay], [bx, by]] = EYES[view];
  const r = view === "side" ? 6 : 8.5;
  return (
    <g>
      <Temple view={view} />
      <circle cx={ax} cy={ay} r={r} fill="#fff" fillOpacity={0.15} stroke="#3A2A20" strokeWidth={2} />
      <circle cx={bx} cy={by} r={r - (view === "side" ? 0.8 : 0)} fill="#fff" fillOpacity={0.15} stroke="#3A2A20" strokeWidth={2} />
      <path d={`M${ax + r} ${ay - 1} Q${(ax + bx) / 2} ${ay - 4} ${bx - r} ${by - 1}`} fill="none" stroke="#3A2A20" strokeWidth={1.8} />
    </g>
  );
}

function Sunglasses({ view }: { view: View }) {
  const [[ax, ay], [bx, by]] = EYES[view];
  const w = view === "side" ? 11 : 17;
  const h = view === "side" ? 9 : 11;
  return (
    <g>
      <Temple view={view} />
      <rect x={ax - w / 2} y={ay - h / 2} width={w} height={h} rx={4} fill="#1F2430" stroke={LINE} strokeWidth={1.8} />
      <rect x={bx - w / 2} y={by - h / 2} width={w} height={h} rx={4} fill="#1F2430" stroke={LINE} strokeWidth={1.8} />
      <path d={`M${ax + w / 2} ${ay - 1} H${bx - w / 2}`} stroke={LINE} strokeWidth={2} />
      <path d={`M${ax - w / 2 + 2.5} ${ay - 1.5} l3 -2.5 M${bx - w / 2 + 2.5} ${by - 1.5} l3 -2.5`} stroke="#fff" strokeWidth={1.4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

function HeartGlasses({ view }: { view: View }) {
  const [[ax, ay], [bx, by]] = EYES[view];
  const k = view === "side" ? 0.8 : 1.12;
  const heart = (x: number, y: number) =>
    `M${x} ${y + 6 * k} C${x - 9 * k} ${y} ${x - 8 * k} ${y - 7 * k} ${x - 3.5 * k} ${y - 6.5 * k} C${x - 1.5 * k} ${y - 6.3 * k} ${x} ${y - 4.5 * k} ${x} ${y - 3 * k} C${x} ${y - 4.5 * k} ${x + 1.5 * k} ${y - 6.3 * k} ${x + 3.5 * k} ${y - 6.5 * k} C${x + 8 * k} ${y - 7 * k} ${x + 9 * k} ${y} ${x} ${y + 6 * k} Z`;
  return (
    <g>
      <Temple view={view} />
      <path d={heart(ax, ay)} fill="#F06A8F" fillOpacity={0.55} stroke="#C2385E" strokeWidth={1.8} strokeLinejoin="round" />
      <path d={heart(bx, by)} fill="#F06A8F" fillOpacity={0.55} stroke="#C2385E" strokeWidth={1.8} strokeLinejoin="round" />
      <path d={`M${ax + 7 * k} ${ay - 3} H${bx - 7 * k}`} stroke="#C2385E" strokeWidth={1.8} />
    </g>
  );
}

function StarGlasses({ view }: { view: View }) {
  const [[ax, ay], [bx, by]] = EYES[view];
  const R = view === "side" ? 8 : 11;
  const star = (x: number, y: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? R * 0.5 : R;
      return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  return (
    <g>
      <Temple view={view} />
      <polygon points={star(ax, ay)} fill="#F5D46B" fillOpacity={0.6} stroke="#C99A2E" strokeWidth={1.8} strokeLinejoin="round" />
      <polygon points={star(bx, by)} fill="#F5D46B" fillOpacity={0.6} stroke="#C99A2E" strokeWidth={1.8} strokeLinejoin="round" />
      <path d={`M${ax + R * 0.6} ${ay} H${bx - R * 0.6}`} stroke="#C99A2E" strokeWidth={1.8} />
    </g>
  );
}

const FACE_ITEMS: Record<string, (p: { view: View }) => React.ReactElement> = {
  roundglasses: RoundGlasses,
  sunglasses: Sunglasses,
  heartglasses: HeartGlasses,
  starglasses: StarGlasses,
};

/** Over the eyes: every face item, CSS shows the one chosen (data-face). */
export function ObieFace({ view }: { view: View }) {
  return (
    <g>
      {Object.entries(FACE_ITEMS).map(([id, Item]) => (
        <g key={id} className={`face face-${id}`}>
          <Item view={view} />
        </g>
      ))}
    </g>
  );
}

const NECK_ITEMS: Record<string, (p: { view: View }) => React.ReactElement> = {
  bandana: Bandana,
  bowtie: BowTie,
  scarf: Scarf,
  bell: Bell,
  necktie: Necktie,
};
const HEAD_ITEMS: Record<string, (p: { view: View }) => React.ReactElement> = {
  blossom: Blossom,
  beret: Beret,
  leaf: Leaf,
  cap: Cap,
  strawhat: StrawHat,
  crown: Crown,
  ribbon: Ribbon,
  beanie: Beanie,
  partyhat: PartyHat,
  chefhat: ChefHat,
  headphones: Headphones,
  bunny: Bunny,
  sunflower: Sunflower,
};

/** Round the neck: the seasonal item plus every neck outfit, CSS picks one. */
export function SeasonNeck({ view }: { view: View }) {
  return (
    <g>
      <g className="outfit outfit-season">
        <SeasonNeckItem view={view} />
      </g>
      {Object.entries(NECK_ITEMS).map(([id, Item]) => (
        <g key={id} className={`outfit outfit-${id}`}>
          <Item view={view} />
        </g>
      ))}
    </g>
  );
}

/** On the head: the seasonal item plus every head outfit, CSS picks one. */
export function SeasonHead({ view }: { view: View }) {
  return (
    <g>
      <g className="outfit outfit-season">
        <SeasonHeadItem view={view} />
      </g>
      {Object.entries(HEAD_ITEMS).map(([id, Item]) => (
        <g key={id} className={`outfit outfit-${id}`}>
          <Item view={view} />
        </g>
      ))}
    </g>
  );
}
