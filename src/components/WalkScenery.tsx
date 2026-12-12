import type { CSSProperties } from "react";
import type { Season } from "@/lib/walk";

/**
 * The world Obie walks through, behind the road (ObieWalk). Drawn for the
 * season it is today, in the same soft hand as Obie:
 *
 *   sky → far mountains → nearer hills → trees and grass by the road →
 *   ground below the road; clouds drifting; in winter, snow falling
 *   (WalkSnow, laid over the visible part of the scene).
 *
 * Trees and tufts of grass lean a little in the wind, each on its own beat;
 * clouds drift. All CSS ("Obie's walk: scenery" in globals.css), paused with
 * reduced motion. Server-rendered, no script. Positions are deterministic
 * (seeded by index), so the scene is the same on every visit.
 *
 * Coordinates: the scene is H tall; the road's top edge is `roadTop` px from
 * the bottom, its bottom edge `roadBottom`.
 */

/** How much of the scene, from its right end, has moving trees, grass and clouds. */
const LIVE_PX = 720;

type Palette = {
  sky: string;
  far: string;
  farCap?: string;
  mid: string;
  ground: string;
  tuft: string;
  tuftDeep: string;
  tree: "conifer-snow" | "sakura" | "green" | "autumn";
};

const PALETTE: Record<Season, Palette> = {
  winter: { sky: "#E6EDF4", far: "#CFD9E4", farCap: "#FBFDFF", mid: "#E4EBF1", ground: "#F3F6F9", tuft: "#B8B39C", tuftDeep: "#9C9780", tree: "conifer-snow" },
  spring: { sky: "#F7EEF1", far: "#D9E5D5", mid: "#CFE2C6", ground: "#E4EFD9", tuft: "#8DBF7E", tuftDeep: "#5F9255", tree: "sakura" },
  summer: { sky: "#E7F2F3", far: "#CADDC6", mid: "#B9D6AE", ground: "#D8EACB", tuft: "#6FA864", tuftDeep: "#4C8344", tree: "green" },
  autumn: { sky: "#F6EEE3", far: "#DED3BE", mid: "#E7CFAC", ground: "#EDE1CA", tuft: "#C8A465", tuftDeep: "#A3803F", tree: "autumn" },
};

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

function mountains(p: Palette): string {
  const caps = p.farCap
    ? `<path d='M52 21 L64 9 L76 21 L70 19 L64 23 L58 19 Z M182 23 L196 7 L210 23 L203 21 L196 26 L189 21 Z' fill='${p.farCap}'/>`
    : "";
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 60' preserveAspectRatio='none'><path d='M0 60 V40 L30 30 L64 9 L100 34 L130 26 L160 34 L196 7 L236 32 L268 24 L300 40 V60 Z' fill='${p.far}'/>${caps}</svg>`,
  );
}

/** A second, paler range behind the first — depth by atmosphere, not detail. */
function farRange(p: Palette): string {
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 260 50' preserveAspectRatio='none'><path d='M0 50 V30 L40 18 L70 26 L112 10 L150 24 L184 16 L222 27 L260 22 V50 Z' fill='${p.far}' opacity='.5'/></svg>`,
  );
}

function hills(p: Palette): string {
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 34' preserveAspectRatio='none'><defs><linearGradient id='h' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='.35'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></linearGradient></defs><path d='M0 34 V20 C26 9 52 7 80 15 C108 23 132 10 160 11 C186 12 204 17 220 20 V34 Z' fill='${p.mid}'/><path d='M0 34 V20 C26 9 52 7 80 15 C108 23 132 10 160 11 C186 12 204 17 220 20 V34 Z' fill='url(%23h)'/></svg>`,
  );
}

/** A small seeded random, so the same index always lands in the same place. */
function rnd(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * A small bird in flight, the way a gull reads from far off: one stroke whose
 * wings beat down and up a few times, then hold out in a glide. The shape
 * itself changes (SMIL, which every browser runs, Safari included) rather
 * than the stroke being squashed, so the wings bend instead of flipping.
 */
function Bird({ delay, scale }: { delay: number; scale: number }) {
  const up = "M1 4.6 Q5 0.4 10 5 Q15 0.4 19 4.6";
  const level = "M1 4 Q5 2.6 10 5 Q15 2.6 19 4";
  const down = "M1 6.2 Q5 5.4 10 4.6 Q15 5.4 19 6.2";
  return (
    <svg viewBox="0 0 20 9" width={18 * scale} height={8 * scale} aria-hidden style={{ overflow: "visible" }}>
      <path d={level} fill="none" stroke="#5B5048" strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" opacity={0.72}>
        <animate
          attributeName="d"
          dur="2.4s"
          begin={`${delay}s`}
          repeatCount="indefinite"
          calcMode="spline"
          keyTimes="0;0.1;0.2;0.3;0.4;0.5;1"
          keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
          values={`${level};${up};${down};${up};${down};${level};${level}`}
        />
      </path>
    </svg>
  );
}

function Tree({ kind, h }: { kind: Palette["tree"]; h: number }) {
  const w = h * 0.72;
  const L = "#5A3A2A";
  if (kind === "conifer-snow") {
    return (
      <svg viewBox="0 0 26 36" width={w} height={h} aria-hidden>
        <rect x={12} y={28} width={2.4} height={7} rx={0.8} fill="#7A5236" />
        <path d="M13 3 L22 15 H17.6 L24 24 H18.6 L25 32 H1 L7.4 24 H2 L8.4 15 H4 Z" fill="#5E7D6A" stroke="#3F5A4A" strokeWidth={0.9} strokeLinejoin="round" />
        <path d="M13 3 L17 8.6 L14.6 8 L13 9.6 L11.4 8 L9 8.6 Z M8.4 15 H17.6 L19.4 17.4 L16.6 16.6 L13 18 L9.4 16.6 L6.6 17.4 Z M7.4 24 H18.6 L20.8 26.6 L17.4 25.8 L13 27.2 L8.6 25.8 L5.2 26.6 Z" fill="#FBFDFF" />
      </svg>
    );
  }
  const crown =
    kind === "sakura" ? ["#F6C6D3", "#EDA6BA"] : kind === "autumn" ? ["#E39A55", "#C9623D"] : ["#8CBE7C", "#5E9457"];
  return (
    <svg viewBox="0 0 26 36" width={w} height={h} aria-hidden>
      <path d="M12 35 L12.4 22 Q11 19 9 18 M13.6 35 L13.2 22 Q15 19.4 17 18.6" fill="none" stroke="#7A5236" strokeWidth={2.2} strokeLinecap="round" />
      <g stroke={L} strokeOpacity={0.35} strokeWidth={0.8}>
        <circle cx={8} cy={15} r={6.4} fill={crown[1]} />
        <circle cx={18} cy={14.6} r={6.6} fill={crown[1]} />
        <circle cx={13} cy={9.4} r={7.6} fill={crown[0]} />
        <circle cx={10} cy={13} r={5.4} fill={crown[0]} />
        <circle cx={16.4} cy={12} r={5.2} fill={crown[0]} />
      </g>
      <circle cx={10.6} cy={7.6} r={2.6} fill="#fff" opacity={0.25} />
    </svg>
  );
}

function Tuft({ c, deep }: { c: string; deep: string }) {
  return (
    <svg viewBox="0 0 14 10" width={14} height={10} aria-hidden>
      <path d="M2 10 Q2.6 5 1 2 Q4 5 4.6 10 M5.6 10 Q6.2 3.6 7 0.6 Q8 4 8.4 10 M9.4 10 Q10.4 5.4 13 3 Q11.6 6.6 11.6 10" fill={c} stroke={deep} strokeWidth={0.6} strokeLinejoin="round" />
    </svg>
  );
}

function Cloud() {
  return (
    <svg viewBox="0 0 60 22" width={60} height={22} aria-hidden>
      <g fill="#fff" opacity={0.92}>
        <ellipse cx={20} cy={14} rx={14} ry={7} />
        <ellipse cx={34} cy={10} rx={13} ry={9} />
        <ellipse cx={46} cy={14.6} rx={11} ry={6.4} />
      </g>
    </svg>
  );
}

export function WalkScenery({
  season,
  width,
  height,
  roadTop,
  roadBottom,
}: {
  season: Season;
  width: number;
  height: number;
  roadTop: number;
  roadBottom: number;
}) {
  const p = PALETTE[season];
  const trees = Math.max(2, Math.floor(width / 110));
  const tufts = Math.max(4, Math.floor(width / 30));
  const clouds = Math.max(2, Math.floor(width / 240));
  // Only the stretch you see moves. The scroller opens at the right end
  // (Obie and the road ahead), and the scene grows with every diary — at
  // 300 diaries it is ~7000px with 200+ tufts. Animating all of them cost
  // real frames on slower phones; the far past holds still instead.
  const live = (x: number) => x > width - LIVE_PX;
  const style: CSSProperties = {
    background: [
      `linear-gradient(to top, ${p.ground} 0 ${roadBottom}px, transparent ${roadBottom}px)`,
      `${hills(p)} 0 calc(100% - ${roadTop - 6}px) / 220px 34px repeat-x`,
      // Haze where the mountains meet the hills, so the far range sits back.
      `linear-gradient(to top, transparent ${roadTop + 4}px, ${p.sky}cc ${roadTop + 12}px, transparent ${roadTop + 30}px)`,
      `${mountains(p)} 40px calc(100% - ${roadTop + 8}px) / 300px 60px repeat-x`,
      `${farRange(p)} 0 calc(100% - ${roadTop + 22}px) / 260px 50px repeat-x`,
      `linear-gradient(to bottom, ${p.sky}, transparent ${height - roadTop}px)`,
    ].join(", "),
  };
  return (
    <div aria-hidden className="walk-scenery pointer-events-none absolute inset-0 overflow-hidden" style={style}>
      {Array.from({ length: clouds }, (_, i) => {
        const left = Math.round((i + 0.3 + rnd(i, 1) * 0.5) * (width / clouds));
        return (
          <span
            key={`c${i}`}
            className={`${live(left) ? "walk-cloud " : ""}absolute`}
            style={{ left, top: 6 + Math.round(rnd(i, 2) * 18), animationDelay: `${-rnd(i, 3) * 40}s` }}
          >
            <Cloud />
          </span>
        );
      })}
      {/* A few birds crossing the sky, only over the stretch you see. */}
      {Array.from({ length: season === "winter" ? 1 : 3 }, (_, i) => (
        <span
          key={`b${i}`}
          className="walk-bird absolute"
          style={{
            left: width - 60 - i * 70 - Math.round(rnd(i, 21) * 40),
            top: 14 + Math.round(rnd(i, 22) * 22),
            animationDelay: `${-rnd(i, 23) * 26}s`,
            animationDuration: `${22 + rnd(i, 24) * 10}s`,
          }}
        >
          <span className="walk-bird-bob block" style={{ animationDelay: `${-rnd(i, 27) * 3}s` }}>
            <Bird delay={-rnd(i, 25) * 2.4} scale={0.8 + rnd(i, 26) * 0.4} />
          </span>
        </span>
      ))}
      {Array.from({ length: trees }, (_, i) => {
        const h = 22 + Math.round(rnd(i, 4) * 14);
        const left = Math.round((i + rnd(i, 5) * 0.7) * (width / trees));
        return (
          <span
            key={`t${i}`}
            className={`${live(left) ? "walk-tree " : ""}absolute`}
            style={{
              left,
              bottom: roadTop - 3 + Math.round(rnd(i, 6) * 6),
              animationDelay: `${-rnd(i, 7) * 4}s`,
              animationDuration: `${3.2 + rnd(i, 8) * 1.6}s`,
            }}
          >
            <Tree kind={p.tree} h={h} />
          </span>
        );
      })}
      {Array.from({ length: tufts }, (_, i) => {
        const below = i % 3 === 1;
        const left = Math.round(i * (width / tufts) + rnd(i, 9) * 12);
        return (
          <span
            key={`g${i}`}
            className={`${live(left) ? "walk-tuft " : ""}absolute`}
            style={{
              left,
              bottom: below ? roadBottom - 9 : roadTop - 2,
              animationDelay: `${-rnd(i, 10) * 3}s`,
              scale: String(0.8 + rnd(i, 11) * 0.5),
            }}
          >
            <Tuft c={p.tuft} deep={p.tuftDeep} />
          </span>
        );
      })}
    </div>
  );
}

/** Snow falling over the visible part of the walk (winter only). */
export function WalkSnow() {
  // Two layers of flakes that fall by moving (transform), not by repainting:
  // each is one tile taller than the box and slides down exactly one tile.
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="walk-snow-sway absolute -inset-x-2 inset-y-0">
        <div className="walk-snow walk-snow-a absolute inset-x-0 bottom-0" />
        <div className="walk-snow walk-snow-b absolute inset-x-0 bottom-0" />
      </div>
    </div>
  );
}
