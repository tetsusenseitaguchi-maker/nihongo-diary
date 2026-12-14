import type { CSSProperties, ReactNode } from "react";
import { BOTTOM_COLORS, EYE_COLORS, HAIR_COLORS, SKINS, TOP_COLORS, type AvatarConfig } from "@/lib/avatar";
import { Blob, fluff, LINE } from "@/components/ObieRig";

/**
 * A learner's avatar, drawn the way Obie is drawn: the same warm brown
 * outline, round soft shapes, a darker and a lighter tone of every colour
 * (hair has its shadow under the fringe and a shine on top; eyes have two
 * highlights), a little blush. A short, full-body figure — about two heads
 * tall — so it can stand next to Obie.
 *
 * viewBox 0 0 120 170, feet on y≈166. The head is drawn around (60, 50) in
 * its own coordinates and moved up or down with the figure's height.
 *
 * Groups carry av-* classes so LivingAvatar (and globals.css, "A living
 * avatar") can move it: av-upper (breathing), av-head (tilt), av-gaze (the
 * face turning), av-look (pupils), av-eye (blink) with av-eye-open /
 * av-eye-smile / av-eye-wide, av-mouth / av-mouth-happy / av-mouth-o,
 * av-arm-l / av-arm-r. Drawn alone it simply stands still.
 *
 * crop="face" frames the head for small round spots. Pure SVG, no hooks —
 * usable from server components.
 */

const INK = "#1C110C";
const HEIGHT_LEG = { short: 25, mid: 33, tall: 41 } as const;
/** The head is drawn at this scale around the base of the neck, so the figure
 *  reads closer to a person (about 2.5 heads tall) than a bobblehead. */
const HEAD_SCALE = 0.84;
const HEAD_T = `translate(60 80) scale(${HEAD_SCALE}) translate(-60 -80)`;
const TORSO_T = "translate(60 85) scale(1.14 0.88) translate(-60 -85)";
/** Legs and shoes a little wider too, so the figure isn't spindly. */
const LEGS_T = "translate(60 0) scale(1.13 1) translate(-60 0)";

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => Math.max(0, Math.min(255, ((n >> s) & 255) + amt));
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, "0")}`;
}

/** Same config → same id, so two identical avatars on a page share an identical clip. */
function idOf(a: AvatarConfig): string {
  const s = JSON.stringify(a);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `av${(h >>> 0).toString(36)}`;
}

const pv = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" });

/* ───────────────────────── hair ───────────────────────── */

/** Fringe + crown, in head coordinates. Rendered twice: once as the shadow it
 *  casts on the forehead, once for real. */
function hairFront(a: AvatarConfig, fill: string, w: number): ReactNode {
  const s = { fill, stroke: w ? LINE : "none", strokeWidth: w, strokeLinejoin: "round" as const };
  switch (a.hair) {
    case "short":
      return <path d="M30 51 Q27 17 60 17 Q93 17 90 51 Q88 38 80 35 L76 42 L70 34 L64 41 L58 33 L52 40 L46 34 Q38 36 34 44 Q31 47 30 51 Z" {...s} />;
    case "side":
      return <path d="M30 51 Q27 16 60 16 Q93 16 90 51 Q88 40 83 35 Q68 47 43 35 Q36 38 33 46 Q31 48 30 51 Z" {...s} />;
    case "spiky":
      return <path d="M30 52 L26 32 L37 33 L36 17 L49 25 L58 9 L66 24 L80 14 L81 30 L94 30 L90 52 Q88 40 80 36 L75 43 L69 35 L62 42 L56 34 L49 41 Q40 36 34 45 Z" {...s} />;
    case "curly":
      return <Blob parts={fluff(60, 29, 31, 13, 12, 7.5, 0.2)} fill={fill} w={w} />;
    case "afro":
      return <Blob parts={fluff(60, 27, 32, 12, 12, 8, 0.4)} fill={fill} w={w} />;
    case "buzz":
      // very short: a soft tone over the scalp with a gentle hairline, no hard outline
      return <path d="M31.2 47 Q30 22.6 60 22.4 Q90 22.6 88.8 47 Q86 38 80 35.4 Q70 32.6 60 33 Q50 32.6 40 35.4 Q34 38 31.2 47 Z" fill={fill} opacity={w ? 0.62 : 1} />;
    case "bob":
      return <path d="M28 68 Q25 16 60 16 Q95 16 92 68 L86 68 Q87 48 80 38 Q72 44 60 40 Q48 44 40 38 Q33 48 34 68 Z" {...s} />;
    case "hime":
      return <path d="M29 74 Q25 16 60 16 Q95 16 91 74 L84 74 Q85 52 83 42 L37 42 Q35 52 36 74 Z" {...s} />;
    case "long":
      return <path d="M29 72 Q25 16 60 16 Q95 16 91 72 L85 72 Q87 48 79 36 Q68 31 60 25 Q52 31 41 36 Q33 48 35 72 Z" {...s} />;
    case "wavy":
      return <path d="M29 70 Q25 16 60 16 Q95 16 91 70 Q89 56 87 48 Q86 40 82 35 Q66 47 42 35 Q35 40 34 50 Q32 60 29 70 Z" {...s} />;
    case "bun":
    case "ponytail":
    case "twintails":
      return <path d="M30 51 Q27 18 60 18 Q93 18 90 51 Q87 40 77 37 Q68 33 60 37 Q52 33 43 37 Q33 40 30 51 Z" {...s} />;
    case "upbang":
      // short, with the fringe brushed up and back off the forehead
      return <path d="M30 50 Q27 28 35 21 Q38 11 50 9 Q56 4 64 7 Q70 3 76 9 Q88 11 90 25 Q93 37 90 50 Q88 41 84 37 Q82 30 76 30 Q77 22 70 20 Q64 26 58 22 Q54 28 48 27 Q46 33 40 34 Q34 38 30 50 Z" {...s} />;
    case "centerpart":
      return <path d="M30 56 Q27 16 60 16 Q93 16 90 56 Q88.6 44 84 37.6 Q77 31 68 28.6 Q63 26 60.8 21.8 L60 20.6 L59.2 21.8 Q57 26 52 28.6 Q43 31 36 37.6 Q31.4 44 30 56 Z" {...s} />;
    case "pompadour":
      return <path d="M30 51 Q27 30 34 22 Q36 10 52 7 Q62 2 74 7 Q90 10 91 26 Q92 38 90 51 Q88 41 83 36 Q76 25 62 27 Q50 28 44 35 Q35 39 30 51 Z" {...s} />;
    case "mohawk":
      return (
        <g>
          <path d="M31.4 46 Q30.4 23 60 22.8 Q89.6 23 88.6 46 Q80 35 60 34.6 Q40 35 31.4 46 Z" fill={fill} opacity={w ? 0.28 : 0} />
          <path d="M51.4 35.4 Q49.4 29 50 23 Q47.6 19 47.4 14.6 Q51 16.4 53 18.4 Q52.6 12 54.4 7.6 Q57 10.6 58.2 14.4 Q59 7.4 61.4 3.4 Q63.2 8 63.4 13.6 Q65.6 9.6 68.6 8 Q69.4 13 68.2 18 Q70.6 16.4 73 15.6 Q72.6 20.6 70.2 23.6 Q70.8 29.4 68.6 35.4 Q60 32.8 51.4 35.4 Z" {...s} />
        </g>
      );
    case "messy":
      return <path d="M30 52 Q24 44 28 38 Q22 30 32 26 Q30 14 44 16 Q48 6 60 11 Q72 4 78 15 Q92 14 90 26 Q98 32 92 40 Q95 46 90 52 Q88 41 81 37 L77 44 L72 35 L66 42 L61 34 L54 41 L49 34 Q39 36 34 45 Z" {...s} />;
    case "braid":
      return <path d="M30 52 Q27 16 60 16 Q93 16 90 52 Q88 40 82 35 Q68 46 43 35 Q36 38 33 46 Q31 49 30 52 Z" {...s} />;
    case "dreads":
      return <path d="M30 56 Q26 17 60 17 Q94 17 90 56 Q88 42 82 38 Q80 46 76 40 Q72 46 68 38 Q64 46 60 38 Q56 46 52 38 Q48 46 44 40 Q40 46 38 38 Q32 42 30 56 Z" {...s} />;
    case "combover":
      // a bald top with hair left only around the sides, and three brave strands across
      return (
        <g>
          <path d="M31.2 52 Q30.4 43 34.4 38.4 Q36.4 44 36 50.6 Q33.6 51.6 31.2 52 Z M88.8 52 Q89.6 43 85.6 38.4 Q83.6 44 84 50.6 Q86.4 51.6 88.8 52 Z" fill={fill} stroke={w ? LINE : "none"} strokeWidth={w ? 1.4 : 0} strokeLinejoin="round" />
          {w > 0 && <path d="M36 36.4 Q58 24.6 84.4 33.6 M37.6 33 Q60 21.6 83 30.4" fill="none" stroke={fill} strokeWidth={1.3} strokeLinecap="round" opacity={0.9} />}
        </g>
      );
    default:
      return null;
  }
}

function HairBack({ a, col }: { a: AvatarConfig; col: string }) {
  const dark = shade(col, -26);
  const s = { fill: dark, stroke: LINE, strokeWidth: 2, strokeLinejoin: "round" as const };
  switch (a.hair) {
    case "afro":
      return <Blob parts={fluff(60, 44, 41, 33, 17, 10)} fill={dark} />;
    case "bob":
      return <path d="M28 50 Q25 80 36 82 L84 82 Q95 80 92 50 Z" {...s} />;
    case "hime":
      return <path d="M29 48 Q25 96 30 112 L90 112 Q95 96 91 48 Z" {...s} />;
    case "long":
      return <path d="M29 48 Q23 92 32 110 Q46 114 60 110 Q74 114 88 110 Q97 92 91 48 Z" {...s} />;
    case "wavy":
      return <path d="M29 48 Q21 68 28 82 Q22 96 33 106 Q46 112 60 107 Q74 112 87 106 Q98 96 92 82 Q99 68 91 48 Z" {...s} />;
    case "bun":
      return (
        <g>
          <circle cx={60} cy={17} r={10} {...s} />
          <path d="M54 13 Q58 10 63 12" fill="none" stroke={shade(col, 30)} strokeWidth={1.8} strokeLinecap="round" />
        </g>
      );
    case "ponytail":
      return (
        <g>
          <path d="M83 33 Q105 40 101 70 Q99 88 88 94 Q95 70 81 50 Z" {...s} />
          <path d="M80 34 l6 6" stroke={TOP_COLORS[1]} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "braid":
      // one braid over the shoulder
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={84 + i * 0.9} cy={58 + i * 9} rx={6 - i * 0.4} ry={5.6} fill={dark} stroke={LINE} strokeWidth={1.8} />
          ))}
          <path d="M84.4 98 l-1 6 M88 98 l1 6 M86 98 v7" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={87.2} cy={96} r={2.4} fill={TOP_COLORS[1]} stroke={LINE} strokeWidth={1.3} />
        </g>
      );
    case "dreads":
      return (
        <g>
          {[30, 36, 42, 78, 84, 90].map((x, i) => (
            <path key={x} d={`M${x} 46 Q${x + (i < 3 ? -2 : 2)} 70 ${x + (i < 3 ? -1 : 1)} ${86 + (i % 3) * 3}`} stroke={LINE} strokeWidth={7.6} strokeLinecap="round" fill="none" />
          ))}
          {[30, 36, 42, 78, 84, 90].map((x, i) => (
            <path key={`f${x}`} d={`M${x} 46 Q${x + (i < 3 ? -2 : 2)} 70 ${x + (i < 3 ? -1 : 1)} ${86 + (i % 3) * 3}`} stroke={dark} strokeWidth={4.4} strokeLinecap="round" fill="none" />
          ))}
        </g>
      );
    case "twintails":
      return (
        <g>
          <path d="M35 36 Q12 44 16 76 Q18 92 29 96 Q22 72 37 52 Z" {...s} />
          <path d="M85 36 Q108 44 104 76 Q102 92 91 96 Q98 72 83 52 Z" {...s} />
          <circle cx={34} cy={40} r={3.4} fill={TOP_COLORS[5]} stroke={LINE} strokeWidth={1.4} />
          <circle cx={86} cy={40} r={3.4} fill={TOP_COLORS[5]} stroke={LINE} strokeWidth={1.4} />
        </g>
      );
    default:
      return null;
  }
}

/** Shine and a few locks on top of the fringe — what makes hair read as hair. */
function HairDetail({ a, col }: { a: AvatarConfig; col: string }) {
  const hi = shade(col, a.hairColor >= 5 && a.hairColor <= 7 ? 22 : 46);
  const lo = shade(col, -30);
  const shine = (d: string) => <path d={d} fill="none" stroke={hi} strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />;
  const lock = (d: string) => <path d={d} fill="none" stroke={lo} strokeWidth={1.3} strokeLinecap="round" opacity={0.9} />;
  switch (a.hair) {
    case "curly":
    case "afro":
      return (
        <g>
          {shine("M40 22 Q43 19 47 19")}
          {shine("M64 17 Q67 16 70 17")}
        </g>
      );
    case "buzz":
      return <g>{shine("M44 27 Q50 25 55 25")}</g>;
    case "mohawk":
      return (
        <g>
          {shine("M56.6 16 Q57.6 11 60.6 6.4")}
          {lock("M60 34 Q59.6 26 61 18")}
        </g>
      );
    case "upbang":
      return (
        <g>
          {shine("M42 16 Q50 9 60 9")}
          {lock("M58 22 Q58 14 62 9")}
          {lock("M70 20 Q71 14 75 11")}
          {lock("M48 27 Q47 19 51 13")}
        </g>
      );
    case "centerpart":
      return (
        <g>
          {shine("M40 27 Q45 22 52 20")}
          {shine("M68 20 Q75 22 80 27")}
          {lock("M57.6 23.6 Q47 28 39 38")}
          {lock("M62.4 23.6 Q73 28 81 38")}
          {lock("M54 19 Q46 22 41 29")}
        </g>
      );
    case "dreads":
      return <g>{lock("M44 26 Q46 32 44 38 M60 22 V36 M76 26 Q74 32 76 38")}</g>;
    case "combover":
      return <path d="M48 26 Q54 22.6 60 22.6" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.45} />;
    case "pompadour":
      return (
        <g>
          {shine("M44 14 Q56 7 70 9")}
          {lock("M46 20 Q62 13 80 20")}
          {lock("M83 36 Q86 28 82 22")}
          {lock("M36 36 Q34 30 37 25")}
        </g>
      );
    case "none":
      return <path d="M46 26 Q52 23 58 23" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.35} />;
    case "side":
    case "wavy":
      return (
        <g>
          {shine("M40 26 Q47 21 55 20")}
          {shine("M60 19.5 Q64 19 67 20")}
          {lock("M52 22 Q62 32 74 38")}
          {lock("M44 26 Q50 33 56 40")}
        </g>
      );
    case "long":
    case "bob":
      return (
        <g>
          {shine("M40 26 Q46 21 53 20")}
          {shine("M67 20 Q73 21 78 25")}
          {lock("M60 19 V26")}
          {lock("M46 32 Q40 46 40 60")}
          {lock("M74 32 Q80 46 80 60")}
        </g>
      );
    case "hime":
      return (
        <g>
          {shine("M40 26 Q47 21 55 20")}
          {lock("M48 30 V41 M60 29 V41 M72 30 V41")}
        </g>
      );
    default:
      return (
        <g>
          {shine("M40 27 Q46 22 54 21")}
          {shine("M59 20.5 Q63 20 66 21")}
          {lock("M70 24 Q73 30 72 35")}
          {lock("M54 24 Q55 30 52 36")}
        </g>
      );
  }
}

/* ───────────────────────── face ───────────────────────── */

function EyeOpen({ a, skin, x }: { a: AvatarConfig; skin: string; x: number }) {
  const iris = EYE_COLORS[a.eyeColor];
  const y = 54;
  if (a.eyes === "smile") {
    return <path d={`M${x - 4.6} ${y + 1} Q${x} ${y - 4.4} ${x + 4.6} ${y + 1}`} fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" />;
  }
  const rx = a.eyes === "almond" ? 4.9 : 4.3;
  const ry = a.eyes === "almond" ? 4 : 5.3;
  return (
    <g>
      <g className="av-look">
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={iris} />
        <ellipse cx={x} cy={y + 0.4} rx={rx * 0.62} ry={ry * 0.66} fill="#120A07" />
        <circle cx={x + 1.5} cy={y - 2} r={1.45} fill="#fff" />
        <circle cx={x - 1.5} cy={y + 2.2} r={0.7} fill="#fff" opacity={0.85} />
      </g>
      {a.eyes !== "sleepy" && (
        <path d={`M${x - 4.2} ${y - ry - 1.6} Q${x} ${y - ry - 3.4} ${x + 4.2} ${y - ry - 1.6}`} fill="none" stroke={shade(skin, -34)} strokeWidth={0.9} strokeLinecap="round" opacity={0.55} />
      )}
      {a.eyes === "sleepy" && (
        <g>
          <path d={`M${x - 5.4} ${y - 6} H${x + 5.4} V${y - 0.6} Q${x} ${y - 3} ${x - 5.4} ${y - 0.6} Z`} fill={skin} />
          <path d={`M${x - 5} ${y - 0.6} Q${x} ${y - 3} ${x + 5} ${y - 0.6}`} fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        </g>
      )}
      {a.eyes === "lashes" && (
        <path
          d={x < 60 ? `M${x - 3.6} ${y - 4} l-2.3 -1.8 M${x - 4.4} ${y - 1.6} l-2.6 -0.6` : `M${x + 3.6} ${y - 4} l2.3 -1.8 M${x + 4.4} ${y - 1.6} l2.6 -0.6`}
          stroke={INK}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function Brows({ a, col }: { a: AvatarConfig; col: string }) {
  const c = a.hair === "none" ? shade(col, -10) : shade(col, -18);
  const g = { stroke: c, fill: "none", strokeLinecap: "round" as const };
  switch (a.brows) {
    case "straight":
      return <g {...g} strokeWidth={2.2}><path d="M43.5 45 H52.5" /><path d="M67.5 45 H76.5" /></g>;
    case "thick":
      return <g {...g} strokeWidth={3.4}><path d="M43.5 46 Q48 43 53 45" /><path d="M67 45 Q72 43 76.5 46" /></g>;
    case "raised":
      return <g {...g} strokeWidth={2.1}><path d="M43.5 45.5 Q47 41.5 52.5 43" /><path d="M67.5 43 Q73 41.5 76.5 45.5" /></g>;
    default:
      return <g {...g} strokeWidth={2}><path d="M44 46 Q48 43.5 52.5 45" /><path d="M67.5 45 Q72 43.5 76 46" /></g>;
  }
}

function Mouth({ a }: { a: AvatarConfig }) {
  switch (a.mouth) {
    case "grin":
      return (
        <g>
          <path d="M53 65.5 Q60 75 67 65.5 Z" fill="#7A2A20" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M56 70.5 Q60 73.5 64 70.5 Q60 69 56 70.5 Z" fill="#E8836F" />
        </g>
      );
    case "small":
      return <path d="M57 67.5 Q60 69.4 63 67.5" fill="none" stroke={LINE} strokeWidth={1.8} strokeLinecap="round" />;
    case "cat":
      return <path d="M54.5 66 Q57.2 69.4 60 66.4 Q62.8 69.4 65.5 66" fill="none" stroke={LINE} strokeWidth={1.7} strokeLinecap="round" />;
    default:
      return <path d="M54 66 Q60 71.5 66 66" fill="none" stroke={LINE} strokeWidth={1.8} strokeLinecap="round" />;
  }
}

function Beard({ a, col }: { a: AvatarConfig; col: string }) {
  const s = { fill: col, stroke: LINE, strokeWidth: 1.6, strokeLinejoin: "round" as const };
  switch (a.beard) {
    case "stubble":
      return <path d="M34 60 Q36 80 60 80 Q84 80 86 60 Q80 72 60 73 Q40 72 34 60 Z" fill={col} opacity={0.26} />;
    case "mustache":
      return <path d="M51.5 64 Q55.5 60.5 60 63 Q64.5 60.5 68.5 64 Q64.5 66.2 60 64.8 Q55.5 66.2 51.5 64 Z" {...s} />;
    case "goatee":
      return (
        <g>
          <path d="M52 64 Q56 61.2 60 63 Q64 61.2 68 64 Q64 65.6 60 64.6 Q56 65.6 52 64 Z" {...s} />
          <path d="M55 72 Q60 70.5 65 72 Q64 78 60 78.5 Q56 78 55 72 Z" {...s} />
        </g>
      );
    case "full":
      // Beard below the mouth and a moustache above it, so the mouth (and
      // every expression) still shows.
      return (
        <g>
          <path d="M32 54 Q32 82 60 84 Q88 82 88 54 Q85.4 65.6 77.6 68.8 Q71 71.2 67.2 70.6 Q60 74.6 52.8 70.6 Q49 71.2 42.4 68.8 Q34.6 65.6 32 54 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d="M48.6 65 Q54 62 60 63.6 Q66 62 71.4 65 Q66 65.2 60 64.6 Q54 65.2 48.6 65 Z" fill={col} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
        </g>
      );
    default:
      return null;
  }
}

/* ───────────────────────── body ───────────────────────── */

const CREAM = "#F7F3EA";
/** Open-collar short-sleeve shirts with an all-over print (defs: `${id}-print`). */
const PRINTS: string[] = ["obieprint", "dogprint", "pigprint", "aloha"];
const SOCK_COLORS: Record<string, string> = { white: "#F7F5F0", gray: "#A9A6A0", navy: "#1F2A44", burgundy: "#6E2333", stripe: "#F7F5F0" };
const DENIM = "#4F6E9C";

/**
 * What each garment is made of, and so how it takes the light (2026-12-14:
 * everything used to shine like satin). Matte cloth — knit, fleece, cotton,
 * denim — gets a broad, soft light and a texture of its own; only wool
 * suiting gives a faint sheen, and only nylon and leather really gleam.
 */
type Cloth = "knit" | "fleece" | "cotton" | "denim" | "cord" | "jersey" | "wool" | "nylon" | "leather";
const TOP_CLOTH: Record<string, Cloth> = {
  tee: "cotton", shirt: "cotton", hoodie: "fleece", sweater: "knit", border: "cotton", polo: "cotton",
  cardigan: "knit", jacket: "cotton", denim: "denim", down: "nylon", oxford: "cotton", henley: "cotton",
  rugby: "cotton", cable: "knit", blazer: "wool", leather: "leather", bomber: "nylon", chore: "cotton",
  suit: "wool", sweat: "fleece", obieprint: "cotton", dogprint: "cotton", pigprint: "cotton",
  turtle: "knit", vneck: "knit", knitvest: "knit", flannel: "cotton", aloha: "cotton", trench: "cotton",
  pcoat: "wool", track: "jersey", fleecezip: "fleece", yukata: "cotton",
};
const BOTTOM_CLOTH: Record<string, Cloth> = {
  pants: "cotton", jeans: "denim", shorts: "cotton", skirt: "cotton", chinos: "cotton", slim: "denim", baggy: "cotton", slacks: "wool",
  cargo: "cotton", cords: "cord", jogger: "fleece", wide: "wool", pleated: "wool",
};
/** How bright the lit side gets, per cloth. */
const CLOTH_LIGHT: Record<Cloth, number> = { knit: 0.05, fleece: 0.06, cotton: 0.07, denim: 0.08, cord: 0.07, jersey: 0.16, wool: 0.12, nylon: 0.3, leather: 0.36 };
const TEXTURED: Cloth[] = ["knit", "fleece", "denim", "cord"];
const glossy = (c: Cloth) => c === "nylon" || c === "leather";
function topCloth(top: string): Cloth {
  return TOP_CLOTH[top] ?? "cotton";
}
function bottomCloth(bottom: string): Cloth {
  return BOTTOM_CLOTH[bottom] ?? "cotton";
}
/** The garment's main colour: a border tee is cream with stripes in the
 *  chosen colour; a denim jacket is denim over a tee in the chosen colour. */
function topFill(a: AvatarConfig): string {
  if (a.top === "border") return CREAM;
  if (a.top === "denim") return DENIM;
  return TOP_COLORS[a.topColor];
}

/**
 * One continuous arm, hanging beside a slim body: every outline is drawn
 * first and every fill on top, so the elbow has no seam. The forearm lives in
 * two groups with the same class (outline, then fill) so they rotate
 * together. A short sleeve is a straight tube that ends cleanly (butt ends),
 * not a puff.
 */
/**
 * `front`: the arm drawn a second time over the body, without its outline,
 * so the sleeve joins the shoulder instead of sitting behind the torso
 * (2026-12-14: "the arms look like they are behind"). The first pass, under
 * the body, still gives the outline on the outside; this pass adds a soft
 * line down the inner side where the arm crosses the body.
 */
function Arm({ side, a, skin, gid, front = false }: { side: "l" | "r"; a: AvatarConfig; skin: string; gid: string; front?: boolean }) {
  const top = topFill(a);
  const dark = shade(top, -30);
  const d = side === "l" ? -1 : 1;
  const sx = 60 + 16.4 * d, sy = 91;
  const ex = 60 + 20 * d, ey = 103.6;
  const hx = 60 + 22 * d, hy = 113.4;
  // short sleeves
  const tee = a.top === "tee" || a.top === "polo" || a.top === "border" || PRINTS.includes(a.top);
  // A knit vest has the white shirt's sleeves.
  const vest = a.top === "knitvest";
  const fill = tee ? skin : vest ? "#FBF8F1" : top;
  // Skin keeps its soft lit edge; cloth gets as much as its material takes.
  const cloth = topCloth(a.top);
  const edge = tee ? 0.16 : glossy(cloth) ? 0.26 : cloth === "wool" ? 0.08 : 0.05;
  // the shade down the far side of the arm: soft on matte cloth and skin
  const shadeOp = tee ? 0.12 : glossy(cloth) ? 0.16 : 0.08;
  const texture = !tee && !vest && TEXTURED.includes(cloth) ? `url(#${gid}-${cloth})` : null;
  // the check runs down the sleeves too
  const pattern = a.top === "flannel" ? `url(#${gid}-check)` : null;
  const O = 11.4;
  const W = 8;
  const fore = `M${ex} ${ey} L${hx} ${hy}`;
  const upper = `M${sx} ${sy} L${ex} ${ey}`;
  // the short sleeve: shoulder down to just above the elbow
  const cx = sx + (ex - sx) * 0.7, cy = sy + (ey - sy) * 0.7;
  // Short sleeves: over the body only the sleeve is redrawn; the bare arm
  // below it already hangs clear of the torso.
  if (front && tee) {
    // A short sleeve as a piece of the shirt: it grows out of the shoulder,
    // flares a little, and ends in a hem square to the arm. Outlined over the
    // shoulder, down the outside and along the hem; the seam on the inside
    // melts into the body.
    const X = (x: number) => 60 + (x - 60) * d;
    const len = Math.hypot(ex - sx, ey - sy);
    const ux = ((ex - sx) / len) * d, uy = (ey - sy) / len; // down the arm (in right-side terms)
    const px = uy, py = -ux; // across the arm, outward
    const P = { x: 60 + (cx - 60) * d, y: cy }; // right-side coordinates
    const o = { x: P.x + px * 6.2, y: P.y + py * 6.2 };
    const i = { x: P.x - px * 5.8, y: P.y - py * 5.8 };
    const shape = `M${X(71.6)} 86 Q${X(79.6)} 86.4 ${X(81.6)} 89.8 L${X(o.x)} ${o.y} L${X(i.x)} ${i.y} Q${X(72.4)} 95 ${X(71.6)} 86 Z`;
    // The outline starts partway over the shoulder (the body's own outline
    // covers the rest) and stops where the hem meets the side of the body.
    const q = (t: number, a0: number, a1: number, a2: number) => (1 - t) * (1 - t) * a0 + 2 * (1 - t) * t * a1 + t * t * a2;
    const t0 = 0.45;
    const sh = { x: q(t0, 71.6, 79.6, 81.6), y: q(t0, 86, 86.4, 89.8) };
    const k = Math.min(1, Math.max(0, (o.x - 77.6) / (o.x - i.x)));
    const hemEnd = { x: o.x + (i.x - o.x) * k, y: o.y + (i.y - o.y) * k };
    const edge = `M${X(sh.x)} ${sh.y} Q${X(q(t0 + (1 - t0) / 2, 71.6, 79.6, 81.6) + 0.2)} ${q(t0 + (1 - t0) / 2, 86, 86.4, 89.8) - 0.4} ${X(81.6)} 89.8 L${X(o.x)} ${o.y} L${X(hemEnd.x)} ${hemEnd.y}`;
    const hem = `M${X(o.x - ux * 1.6)} ${o.y - uy * 1.6} L${X(i.x - ux * 1.6)} ${i.y - uy * 1.6}`;
    return (
      <g className={`av-arm-${side}`} style={pv(sx, sy)}>
        <path d={shape} fill={top} />
        {PRINTS.includes(a.top) && <path d={shape} fill={`url(#${gid}-print)`} />}
        {a.top === "border" && <path d={`M${X(o.x - ux * 4.4)} ${o.y - uy * 4.4} L${X(i.x - ux * 4.4)} ${i.y - uy * 4.4}`} stroke={TOP_COLORS[a.topColor]} strokeWidth={2.2} />}
        {/* the sleeve turns away from the light on its outer side */}
        <path d={`M${X(80.4)} 89.4 L${X(o.x - px * 1.2)} ${o.y - py * 1.2}`} stroke="#000" strokeWidth={2.4} strokeLinecap="round" opacity={0.1} />
        <path d={hem} stroke={dark} strokeWidth={0.9} opacity={0.45} />
        <path d={edge} fill="none" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g className={`av-arm-${side}`} style={pv(sx, sy)}>
      {!front && (
        <>
          <path d={upper} stroke={LINE} strokeWidth={O} strokeLinecap="round" />
          <g className={`av-fore-${side}`} style={pv(ex, ey)}>
            <path d={fore} stroke={LINE} strokeWidth={O} strokeLinecap="round" />
          </g>
        </>
      )}
      <path d={upper} stroke={fill} strokeWidth={W} strokeLinecap="round" />
      {texture && <path d={upper} stroke={texture} strokeWidth={W} strokeLinecap="round" />}
      {pattern && <path d={upper} stroke={pattern} strokeWidth={W} strokeLinecap="round" />}
      {/* roundness: a lit edge toward the upper left, shade on the far edge */}
      <path d={upper} transform="translate(-1.9 0)" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={edge} />
      <path d={upper} transform="translate(2.2 0)" stroke="#000" strokeWidth={2.4} strokeLinecap="round" opacity={shadeOp} />
      {a.top === "track" && <path d={upper} transform={`translate(${2.4 * d} 0)`} stroke="#FBF8F1" strokeWidth={1.1} />}
      {/* where the arm lies over the body: a soft shadow it casts on the
          body, and a fine edge that fades in below the armpit */}
      {front && !tee && (
        <>
          <path
            d={`M${sx - 3 * d} ${sy + 4} Q${ex - 5.4 * d} ${(sy + ey) / 2 + 2} ${ex - 5.2 * d} ${ey + 2}`}
            fill="none"
            stroke="#000"
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.09}
          />
          <path
            d={`M${sx + (ex - sx) * 0.4 - 4 * d} ${sy + (ey - sy) * 0.4} Q${ex - 4.4 * d} ${(sy + ey) / 2 + 3} ${ex - 4.1 * d} ${ey + 1}`}
            fill="none"
            stroke={LINE}
            strokeWidth={0.9}
            strokeLinecap="round"
            opacity={0.35}
          />
        </>
      )}
      <g className={`av-fore-${side}`} style={pv(ex, ey)}>
        <path d={fore} stroke={fill} strokeWidth={W} strokeLinecap="round" />
        {front && <path d={`M${ex - 4.1 * d} ${ey + 1} L${hx - 4.2 * d} ${hy - 1.6}`} stroke={LINE} strokeWidth={0.9} strokeLinecap="round" opacity={tee ? 0.5 : 0.35} />}
        {texture && <path d={fore} stroke={texture} strokeWidth={W} strokeLinecap="round" />}
        {pattern && <path d={fore} stroke={pattern} strokeWidth={W} strokeLinecap="round" />}
        {/* a track jacket's two stripes run down the outside of the arm */}
        {a.top === "track" && (
          <path d={fore} transform={`translate(${2.4 * d} 0)`} stroke="#FBF8F1" strokeWidth={1.1} strokeDasharray="0" />
        )}
        <path d={fore} transform="translate(-1.9 0)" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={edge} />
        <path d={fore} transform="translate(2.2 0)" stroke="#000" strokeWidth={2.4} strokeLinecap="round" opacity={shadeOp} />
        {!tee && !["blazer", "suit", "sweat", "bomber", "cable", "rugby", "yukata", "turtle", "vneck", "track", "fleecezip", "pcoat"].includes(a.top) && (
          <path d={`M${hx - 3.2} ${hy - 2} L${hx + 3.2} ${hy - 2}`} transform={`rotate(${8 * d} ${hx} ${hy - 2})`} stroke={dark} strokeWidth={1.3} strokeLinecap="round" opacity={0.8} />
        )}
        {/* cuffs: a white shirt cuff under a blazer, ribbed knit on a bomber
            or a cable sweater, a white collar-and-cuff on a rugby shirt */}
        {["blazer", "suit", "rugby", "pcoat"].includes(a.top) && (
          <path d={`M${hx - 3.6} ${hy - 1.2} L${hx + 3.6} ${hy - 1.2}`} transform={`rotate(${8 * d} ${hx} ${hy - 1.2})`} stroke="#FBF8F1" strokeWidth={2.6} />
        )}
        {["bomber", "cable", "sweat", "turtle", "vneck", "track", "fleecezip"].includes(a.top) && (
          <path d={`M${hx - 3.8} ${hy - 1.8} L${hx + 3.8} ${hy - 1.8}`} transform={`rotate(${8 * d} ${hx} ${hy - 1.8})`} stroke={shade(top, -22)} strokeWidth={3} strokeDasharray="0.9 0.6" />
        )}
        {side === "l" && a.wrist === "watch" && (
          <g transform={`rotate(${8 * d} ${hx} ${hy - 1.4})`}>
            <rect x={hx - 4.4} y={hy - 3.2} width={8.8} height={3.4} rx={1.2} fill="#C9A227" stroke={LINE} strokeWidth={1.1} />
            <circle cx={hx} cy={hy - 1.5} r={2.6} fill="#F7F3EA" stroke="#9C7A14" strokeWidth={1.2} />
            <path d={`M${hx} ${hy - 1.5} v-1.4 M${hx} ${hy - 1.5} h1.1`} stroke={LINE} strokeWidth={0.6} strokeLinecap="round" />
          </g>
        )}
        {/* a hand, not a ball: a palm and a thumb on the side toward the body */}
        <ellipse cx={hx - 2.4 * d} cy={hy + 1.6} rx={1.7} ry={2.6} transform={`rotate(${24 * d} ${hx - 2.4 * d} ${hy + 1.6})`} fill={skin} stroke={LINE} strokeWidth={1.6} />
        <ellipse cx={hx} cy={hy + 3} rx={3.5} ry={4.5} fill={skin} stroke={LINE} strokeWidth={1.9} />
      </g>
    </g>
  );
}

/** A slim, straight body — shoulders level with the arms, sides that fall
 *  straight, a hem — so it reads as a garment, not a balloon. */
function Torso({ a, gid, skin }: { a: AvatarConfig; gid: string; skin: string }) {
  const col = topFill(a);
  const cloth = topCloth(a.top);
  const dark = shade(col, -30);
  const light = shade(col, 22);
  const body =
    "M43.8 92 Q43.6 86.6 49.4 85.6 L53.6 85 Q60 86.6 66.4 85 L70.6 85.6 Q76.4 86.6 76.2 92 Q76.6 104 76.1 110 L76.6 119.8 Q76.6 122.8 73.6 123 Q60 124 46.4 123 Q43.4 122.8 43.4 119.8 L43.9 110 Q43.4 104 43.8 92 Z";
  return (
    <g>
      <path d={body} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      {a.top === "flannel" && <path d={body} fill={`url(#${gid}-check)`} />}
      {a.top === "yukata" && <path d={body} fill={`url(#${gid}-shima)`} />}
      {/* the cloth's own surface: knit stitches, fleece, denim twill */}
      {TEXTURED.includes(cloth) && <path d={body} fill={`url(#${gid}-${cloth})`} />}
      {/* cloth catches the light like a cylinder (defs: -cloth) */}
      <path d={body} fill={`url(#${gid}-cloth)`} />
      <ellipse cx={60} cy={88.6} rx={9} ry={3.2} fill="#000" opacity={glossy(cloth) ? 0.1 : 0.06} />
      {/* a knit or sweatshirt blouses a little over its ribbed hem */}
      {["sweat", "sweater", "cable", "turtle", "vneck", "hoodie"].includes(a.top) && (
        <path d="M45 116.8 Q52.6 118.6 60 118.4 Q67.4 118.6 75 116.8" fill="none" stroke="#000" strokeWidth={1.4} strokeLinecap="round" opacity={0.1} />
      )}
      {glossy(cloth) && <path d="M44.6 94 Q45.6 104 45 116 M75.4 94 Q74.4 104 75 116" fill="none" stroke="#000" strokeWidth={2.2} strokeLinecap="round" opacity={0.08} />}
      {a.top === "leather" && (
        <g fill="none" stroke="#fff" strokeLinecap="round">
          {/* leather: a long soft gleam, a crisp highlight on the shoulder, creases at the waist */}
          <path d="M47.4 89 Q50 100 48.6 116" strokeWidth={2.6} opacity={0.2} />
          <path d="M48.2 90.6 Q49.4 95 49 99" strokeWidth={0.9} opacity={0.6} />
          <path d="M70.4 88 Q72.6 92 72.4 97" strokeWidth={0.8} opacity={0.35} />
          <path d="M47 112 q2.6 -1 5 0 M66 112.4 q2.6 -1 5 0" stroke="#000" strokeWidth={0.8} opacity={0.3} />
        </g>
      )}
      {(a.top === "blazer" || a.top === "suit") && (
        // wool: a faint diagonal twill over the whole cloth
        <path d={body} fill={`url(#${gid}-twill)`} opacity={0.5} />
      )}
      {/* light from the upper left: shade down the right side, a little under the collar */}
      <path d="M70.6 86 L72.4 86.4 Q75.6 87.2 75.8 90.4 L76.6 119.8 Q76.6 122.6 73.8 122.8 L70.4 123 Q72 104 70.6 86 Z" fill={dark} opacity={glossy(cloth) ? 0.28 : cloth === "wool" ? 0.2 : 0.1} />
      {/* a gleam down the lit side — only on cloth that shines */}
      {(glossy(cloth) || cloth === "wool") && (
        <path d="M47 90 V104" stroke={light} strokeWidth={1.8} strokeLinecap="round" opacity={glossy(cloth) ? 0.6 : 0.25} />
      )}
      {/* armpit seams */}
      <path d="M45.4 96 Q47 97.6 47.2 99.4 M74.6 96 Q73 97.6 72.8 99.4" fill="none" stroke={dark} strokeWidth={1.1} strokeLinecap="round" opacity={0.55} />

      {a.top === "tee" && (
        <g>
          <path d="M53.4 85.2 Q60 91.4 66.6 85.2" fill={shade(col, -8)} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
      )}
      {a.top === "hoodie" && (
        <g>
          {/* the neckline: two sides of the hood crossing in front */}
          <path d="M52.6 85.2 Q55 91.6 60.6 93.4 L62.4 91.2 Q57.4 89 55.6 85 Z" fill={shade(col, -14)} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M67.4 85.2 Q65.6 90.8 60.6 93.4 L58.8 91.4 Q63.2 89.2 64.4 85 Z" fill={shade(col, -6)} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          {/* drawstrings */}
          <path d="M57 90.6 Q56.6 95 57.2 99 M63.4 90.6 Q63.8 95 63.2 99" fill="none" stroke="#FBF6EC" strokeWidth={1.4} strokeLinecap="round" />
          <circle cx={57.2} cy={99.6} r={1} fill="#FBF6EC" stroke={LINE} strokeWidth={0.6} />
          <circle cx={63.2} cy={99.6} r={1} fill="#FBF6EC" stroke={LINE} strokeWidth={0.6} />
          {/* kangaroo pocket */}
          <path d="M50.6 118.6 L52.6 108.8 H67.4 L69.4 118.6" fill="none" stroke={dark} strokeWidth={1.4} strokeLinejoin="round" />
          {/* ribbed hem */}
          <path d="M43.6 119.2 Q60 121.2 76.4 119.2" fill="none" stroke={dark} strokeWidth={2} opacity={0.5} />
        </g>
      )}
      {a.top === "polo" && (
        <g>
          {/* placket with two buttons, and a soft collar folded down */}
          <path d="M58.4 86 V97.4 H61.6 V86" fill={shade(col, -8)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <circle cx={60} cy={90.6} r={0.9} fill="#FBF6EC" />
          <circle cx={60} cy={94.6} r={0.9} fill="#FBF6EC" />
          <path d="M53 84.2 L49.6 90.6 Q53.6 91.4 58.6 89.6 L58.8 86.2 Q55.4 86 53 84.2 Z M67 84.2 L70.4 90.6 Q66.4 91.4 61.4 89.6 L61.2 86.2 Q64.6 86 67 84.2 Z" fill={shade(col, 14)} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M43.8 118.6 Q60 120.4 76.2 118.6" fill="none" stroke={dark} strokeWidth={1.1} opacity={0.5} />
        </g>
      )}
      {a.top === "cardigan" && (
        <g>
          {/* open V over a white tee, buttons down the front edge, two pockets */}
          <path d="M53.6 85.2 Q56.6 95 59.4 104.6 L60.6 104.6 Q63.4 95 66.4 85.2 Q60 89.4 53.6 85.2 Z" fill="#FBF6EC" stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M53.4 85.2 Q56.6 95 59.4 104.6 V123.2 M66.6 85.2 Q63.4 95 60.6 104.6 V123.2" fill="none" stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M53.4 85.2 Q56.6 95 59.4 104.6 V123.2" fill="none" stroke={dark} strokeWidth={2.6} opacity={0.35} transform="translate(-1.4 0)" />
          <circle cx={57.8} cy={108.6} r={1} fill={shade(col, 40)} stroke={LINE} strokeWidth={0.6} />
          <circle cx={57.8} cy={114.6} r={1} fill={shade(col, 40)} stroke={LINE} strokeWidth={0.6} />
          <path d="M46.4 109.6 h6.2 v5.6 h-6.2 Z M67.4 109.6 h6.2 v5.6 h-6.2 Z" fill="none" stroke={dark} strokeWidth={1.1} opacity={0.75} />
          <path d="M43.8 118.8 Q60 120.6 76.2 118.8" fill="none" stroke={dark} strokeWidth={2.4} opacity={0.5} />
        </g>
      )}
      {a.top === "shirt" && (
        <g>
          <path d="M60 92 V123.2" stroke={dark} strokeWidth={1.1} />
          <path d="M53.6 85 L60 92.4 L57.2 95 L51.4 88.4 Z M66.4 85 L60 92.4 L62.8 95 L68.6 88.4 Z" fill={shade(col, 14)} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <circle cx={61.6} cy={100} r={0.95} fill={dark} />
          <circle cx={61.6} cy={107.4} r={0.95} fill={dark} />
          <circle cx={61.6} cy={114.8} r={0.95} fill={dark} />
          <path d="M65.4 97.6 h5.6 v4.6 h-5.6 Z" fill="none" stroke={dark} strokeWidth={1} opacity={0.75} />
        </g>
      )}
      {a.top === "sweater" && (
        <g>
          <path d="M53.6 85.4 Q60 92 66.4 85.4" fill="none" stroke={dark} strokeWidth={3.6} strokeLinecap="round" />
          <path d="M53.4 85.2 Q60 92 66.6 85.2" fill="none" stroke={LINE} strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
          <path d="M43.8 118.6 Q60 120.6 76.2 118.6" fill="none" stroke={dark} strokeWidth={3} opacity={0.6} />
          <path d="M48.5 102 l2.9 2.4 2.9 -2.4 2.9 2.4 2.9 -2.4 2.9 2.4 2.9 -2.4 2.9 2.4" fill="none" stroke={light} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M48.5 106.4 l2.9 2.4 2.9 -2.4 2.9 2.4 2.9 -2.4 2.9 2.4 2.9 -2.4 2.9 2.4" fill="none" stroke={dark} strokeWidth={1.1} strokeLinejoin="round" opacity={0.55} />
        </g>
      )}
      {a.top === "border" && (
        <g>
          {[95, 101, 107, 113, 119].map((y) => (
            <path key={y} d={`M44 ${y} H76.2`} stroke={TOP_COLORS[a.topColor]} strokeWidth={2.6} />
          ))}
          <path d="M53.4 85.2 Q60 91.4 66.6 85.2" fill="none" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      )}
      {a.top === "denim" && (
        <g>
          {/* the tee underneath, open front, two chest pockets, orange stitching */}
          <path d="M54 85.2 Q57 104 58.6 123.4 H61.4 Q63 104 66 85.2 Q60 88.6 54 85.2 Z" fill={TOP_COLORS[a.topColor]} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M53.8 85.2 Q51.6 89 51 94.6 L55.6 96.6 Q54.8 90.6 53.8 85.2 Z M66.2 85.2 Q68.4 89 69 94.6 L64.4 96.6 Q65.2 90.6 66.2 85.2 Z" fill={shade(DENIM, -18)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M46.4 99 h7 v6 l-3.5 1.6 l-3.5 -1.6 Z M66.6 99 h7 v6 l-3.5 1.6 l-3.5 -1.6 Z" fill="none" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M46.4 101.4 h7 M66.6 101.4 h7 M44.2 113.6 H57.6 M62.4 113.6 H75.8" stroke="#E0915C" strokeWidth={0.9} strokeDasharray="1.4 1.2" />
          <circle cx={56.8} cy={109} r={1} fill="#C9A227" />
          <circle cx={56.6} cy={117.6} r={1} fill="#C9A227" />
        </g>
      )}
      {a.top === "down" && (
        <g>
          {/* quilted down: stitched channels, a stand-up collar, a zip */}
          {[96, 104, 112].map((y) => (
            <path key={y} d={`M43.8 ${y} Q60 ${y + 2.6} 76.4 ${y}`} fill="none" stroke={dark} strokeWidth={1.3} opacity={0.75} />
          ))}
          {[92, 100, 108, 116].map((y) => (
            <path key={`h${y}`} d={`M47 ${y} Q52 ${y - 1.4} 56 ${y}`} fill="none" stroke={light} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
          ))}
          <path d="M60 86.6 V123.4" stroke={LINE} strokeWidth={1.2} />
          <path d="M51.6 81.4 Q60 84.6 68.4 81.4 L68.8 87.4 Q60 91 51.2 87.4 Z" fill={shade(col, -8)} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          <rect x={59} y={88.6} width={2} height={3.4} rx={0.6} fill="#C9C2B4" stroke={LINE} strokeWidth={0.6} />
        </g>
      )}
      {a.top === "jacket" && (
        <g>
          <path d="M54 85.2 Q57 104 60 123.4 Q63 104 66 85.2 Q60 88.4 54 85.2 Z" fill="#FBF6EC" stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M53.8 85.2 Q51.4 89.6 50.8 96 L56 98.4 Q55 92 53.8 85.2 Z M66.2 85.2 Q68.6 89.6 69.2 96 L64 98.4 Q65 92 66.2 85.2 Z" fill={dark} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M46.4 111 h5.4 M68.2 111 h5.4" stroke={dark} strokeWidth={1.2} strokeLinecap="round" opacity={0.8} />
          <circle cx={57.6} cy={108} r={1.1} fill={dark} />
        </g>
      )}

      {a.top === "oxford" && (
        <g>
          {/* button-down collar, placket, a chest pocket; the oxford weave as faint vertical lines */}
          {[48, 52, 56, 64, 68, 72].map((x) => (
            <path key={x} d={`M${x} 92 V121`} stroke={shade(col, -10)} strokeWidth={0.5} opacity={0.5} />
          ))}
          <path d="M60 91.6 V123.2" stroke={dark} strokeWidth={1.2} />
          <path d="M53.4 84.8 L60 91.8 L56.4 95.4 L50.8 88.8 Z M66.6 84.8 L60 91.8 L63.6 95.4 L69.2 88.8 Z" fill={shade(col, 10)} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <circle cx={55} cy={93.4} r={0.6} fill={dark} />
          <circle cx={65} cy={93.4} r={0.6} fill={dark} />
          {[99, 106, 113, 120].map((y) => (
            <circle key={y} cx={61.4} cy={y} r={0.85} fill="#FBF8F1" stroke={dark} strokeWidth={0.4} />
          ))}
          <path d="M64.8 97.4 h5.6 v5.2 q-2.8 1 -5.6 0 Z" fill="none" stroke={dark} strokeWidth={0.9} opacity={0.75} />
        </g>
      )}
      {a.top === "henley" && (
        <g>
          {/* a round knit neck and a short buttoned placket */}
          <path d="M53.4 85.2 Q60 91.6 66.6 85.2" fill={shade(col, -8)} stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M58.6 88.6 V100 H61.4 V88.6" fill={shade(col, -6)} stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          {[91.4, 94.6, 97.8].map((y) => (
            <circle key={y} cx={60} cy={y} r={0.8} fill={shade(col, 45)} stroke={dark} strokeWidth={0.4} />
          ))}
          <path d="M44 119.2 Q60 120.8 76 119.2" fill="none" stroke={dark} strokeWidth={1} opacity={0.5} />
        </g>
      )}
      {a.top === "rugby" && (
        <g>
          {/* broad hoops, a white collar, a twill placket */}
          {[96, 108].map((y) => (
            <path key={y} d={`M43.9 ${y} H76.3`} stroke={shade(col, 55)} strokeWidth={6} opacity={0.9} />
          ))}
          <path d="M58.4 85.6 V96 H61.6 V85.6" fill="#FBF8F1" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <circle cx={60} cy={89.4} r={0.8} fill={dark} />
          <circle cx={60} cy={93} r={0.8} fill={dark} />
          <path d="M53 84.2 L49.4 90.8 Q53.6 91.8 58.6 89.8 L58.8 86.2 Q55.4 86 53 84.2 Z M67 84.2 L70.6 90.8 Q66.4 91.8 61.4 89.8 L61.2 86.2 Q64.6 86 67 84.2 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M43.8 119 Q60 120.6 76.2 119" fill="none" stroke={dark} strokeWidth={2} opacity={0.45} />
        </g>
      )}
      {a.top === "cable" && (
        <g>
          {/* a fisherman knit: crew rib, three cables down the front, rib hem */}
          <path d="M53.6 85.4 Q60 92 66.4 85.4" fill="none" stroke={dark} strokeWidth={3.4} strokeLinecap="round" strokeDasharray="0.9 0.6" />
          <path d="M53.4 85.2 Q60 92 66.6 85.2" fill="none" stroke={LINE} strokeWidth={1.1} strokeLinecap="round" opacity={0.6} />
          {[51, 60, 69].map((x) => (
            <g key={x}>
              <path d={`M${x - 1.8} 93 ${Array.from({ length: 6 }, (_, i) => `Q${x + (i % 2 ? -2.6 : 2.6)} ${96.4 + i * 4} ${x + (i % 2 ? -1.8 : 1.8)} ${98 + i * 4}`).join(" ")}`} fill="none" stroke={light} strokeWidth={1.5} strokeLinecap="round" />
              <path d={`M${x + 1.8} 93 ${Array.from({ length: 6 }, (_, i) => `Q${x + (i % 2 ? 2.6 : -2.6)} ${96.4 + i * 4} ${x + (i % 2 ? 1.8 : -1.8)} ${98 + i * 4}`).join(" ")}`} fill="none" stroke={dark} strokeWidth={1.2} strokeLinecap="round" opacity={0.55} />
            </g>
          ))}
          <path d="M55.4 92 V121 M64.6 92 V121" stroke={dark} strokeWidth={0.8} strokeDasharray="1 0.8" opacity={0.5} />
          <path d="M43.8 119.6 Q60 121.4 76.2 119.6" fill="none" stroke={dark} strokeWidth={3} strokeDasharray="0.9 0.6" opacity={0.6} />
        </g>
      )}
      {PRINTS.includes(a.top) && (
        <g>
          <path d={body} fill={`url(#${gid}-print)`} />
          <path d={body} fill={`url(#${gid}-cloth)`} />
          {/* a camp collar lying open, a straight placket with buttons */}
          <path d="M54 85.2 Q57.2 91.6 59.6 96 L60.4 96 Q62.8 91.6 66 85.2 Q60 88.4 54 85.2 Z" fill={skin} stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M53.6 84.6 Q50.4 88.6 49.8 92.6 L56.6 94.8 Q55 89.6 53.6 84.6 Z M66.4 84.6 Q69.6 88.6 70.2 92.6 L63.4 94.8 Q65 89.6 66.4 84.6 Z" fill={col} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M60 96 V123.2" stroke={dark} strokeWidth={1.1} />
          {[101, 108, 115].map((y) => (
            <circle key={y} cx={61.4} cy={y} r={0.9} fill="#FBF8F1" stroke={dark} strokeWidth={0.4} />
          ))}
        </g>
      )}
      {a.top === "sweat" && (
        <g>
          {/* a crewneck sweatshirt: rib collar with the little V, raglan seams, rib hem */}
          <path d="M53.6 85.4 Q60 92 66.4 85.4" fill="none" stroke={dark} strokeWidth={3.4} strokeLinecap="round" strokeDasharray="0.9 0.6" />
          <path d="M53.4 85.2 Q60 92 66.6 85.2" fill="none" stroke={LINE} strokeWidth={1.1} strokeLinecap="round" opacity={0.6} />
          <path d="M58.4 90.2 L60 93.4 L61.6 90.2" fill="none" stroke={dark} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M53 86 L46.4 96 M67 86 L73.6 96" stroke={dark} strokeWidth={0.9} opacity={0.5} />
          <path d="M43.8 119.6 Q60 121.4 76.2 119.6" fill="none" stroke={dark} strokeWidth={3} strokeDasharray="0.9 0.6" opacity={0.6} />
        </g>
      )}
      {a.top === "suit" && (
        <g>
          {/* a single-breasted suit jacket over a white shirt and a silk tie */}
          <path d="M54 85.2 Q57 100 59.2 110 H60.8 Q63 100 66 85.2 Q60 88.6 54 85.2 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M56.2 85.4 L60 89.6 L63.8 85.4" fill="none" stroke={LINE} strokeWidth={1} />
          <path d="M58.6 89.4 L61.4 89.4 L62 91.6 L60 93 L58 91.6 Z" fill="#7A2A36" stroke={LINE} strokeWidth={0.6} strokeLinejoin="round" />
          <path d="M58.4 92.4 L61.6 92.4 L62.6 107 L60 110 L57.4 107 Z" fill={`url(#${gid}-silk)`} stroke={LINE} strokeWidth={0.7} strokeLinejoin="round" />
          <path d="M59.6 94 L59 106" stroke="#fff" strokeWidth={0.6} opacity={0.45} strokeLinecap="round" />
          <path d="M53.8 85 Q52.4 90 52.6 94 L50.6 95.4 L55.4 101.6 Q57.4 106 59.2 110.4 Q57 98 55.6 88 Z" fill={shade(col, -14)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M66.2 85 Q67.6 90 67.4 94 L69.4 95.4 L64.6 101.6 Q62.6 106 60.8 110.4 Q63 98 64.4 88 Z" fill={shade(col, -6)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M51.6 95.6 Q53.4 99 55 101.2" fill="none" stroke="#fff" strokeWidth={0.6} opacity={0.35} />
          <path d="M60 110.4 V123.2" stroke={LINE} strokeWidth={1.1} />
          <circle cx={58.4} cy={114.6} r={1} fill={shade(col, -35)} stroke={LINE} strokeWidth={0.4} />
          <path d="M45.6 113 h8 l-.4 2.4 h-7.2 Z M66.4 113 h8 l-.4 2.4 h-7.2 Z" fill={shade(col, -10)} stroke={LINE} strokeWidth={0.8} strokeLinejoin="round" />
          <path d="M66.8 99 h5.6" stroke={LINE} strokeWidth={0.9} />
        </g>
      )}
      {a.top === "blazer" && (
        <g>
          {/* a white oxford underneath, notched lapels, two buttons, flap pockets, a chest pocket square */}
          <path d="M54 85.2 Q57 100 59.2 110 H60.8 Q63 100 66 85.2 Q60 88.6 54 85.2 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M56.2 85.4 L60 90 L63.8 85.4" fill="none" stroke={LINE} strokeWidth={1} />
          <path d="M53.8 85 Q52.4 90 52.6 94 L50.6 95.4 L55.4 101.6 Q57.4 106 59.2 110.4 Q57 98 55.6 88 Z" fill={shade(col, -14)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M66.2 85 Q67.6 90 67.4 94 L69.4 95.4 L64.6 101.6 Q62.6 106 60.8 110.4 Q63 98 64.4 88 Z" fill={shade(col, -6)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M60 110.4 V123.2" stroke={LINE} strokeWidth={1.1} />
          <circle cx={58.4} cy={113} r={1} fill={shade(col, -35)} stroke={LINE} strokeWidth={0.4} />
          <circle cx={58.4} cy={118.4} r={1} fill={shade(col, -35)} stroke={LINE} strokeWidth={0.4} />
          <path d="M45.6 112.6 h8 l-.4 2.4 h-7.2 Z M66.4 112.6 h8 l-.4 2.4 h-7.2 Z" fill={shade(col, -10)} stroke={LINE} strokeWidth={0.8} strokeLinejoin="round" />
          <path d="M66.8 98.6 h5.6" stroke={LINE} strokeWidth={0.9} />
          <path d="M67.6 98.6 l1.2 -1.8 l1.2 1.2 l1.2 -1.4 l.8 2" fill="#FBF8F1" stroke={LINE} strokeWidth={0.5} strokeLinejoin="round" />
        </g>
      )}
      {a.top === "leather" && (
        <g>
          {/* a rider: wide lapels with snaps, an off-centre zip, a belt at the hem */}
          <path d="M54 85.2 Q57.4 96 58.4 106 Q63 96 66 85.2 Q60 88.6 54 85.2 Z" fill="#F7F5F0" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M53.8 85 Q50 90 49.4 96.6 L55 101.6 Q57 103.6 58.4 106 Q56 96 55.4 88 Z" fill={shade(col, -10)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M66.2 85 Q70.4 90 71 96.6 L65.6 101 Q64 96 64.6 88 Z" fill={shade(col, -4)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M58.4 106 L63 123.2" stroke="#C9C2B4" strokeWidth={1.3} />
          <path d="M58.4 106 L63 123.2" stroke={LINE} strokeWidth={0.5} strokeDasharray="0.8 0.8" />
          <circle cx={51} cy={94.2} r={0.75} fill="#C9C2B4" />
          <circle cx={69.4} cy={94.2} r={0.75} fill="#C9C2B4" />
          <path d="M43.6 118.4 H76.4" stroke={shade(col, -18)} strokeWidth={3} />
          <rect x={66.4} y={116.6} width={3.4} height={3.6} rx={0.4} fill="none" stroke="#C9C2B4" strokeWidth={0.9} />
          <path d="M66.8 104 l5.4 -1.2" stroke="#C9C2B4" strokeWidth={1} strokeLinecap="round" />
        </g>
      )}
      {a.top === "bomber" && (
        <g>
          {/* ribbed collar and hem, a centre zip, a sleeve-pocket hint, flight-jacket sheen */}
          <path d="M60 87 V119" stroke="#C9C2B4" strokeWidth={1.2} />
          <path d="M52.6 83.8 Q60 88.4 67.4 83.8 L67.6 87.4 Q60 92 52.4 87.4 Z" fill={shade(col, -20)} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" strokeDasharray="0" />
          <path d="M53 86.2 Q60 90.4 67 86.2" fill="none" stroke={shade(col, -38)} strokeWidth={1.4} strokeDasharray="0.9 0.6" />
          <path d="M43.6 118.6 Q60 121 76.4 118.6 L76.6 121 Q60 124 43.4 121 Z" fill={shade(col, -20)} stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M44 120 Q60 122.6 76 120" fill="none" stroke={shade(col, -38)} strokeWidth={1.4} strokeDasharray="0.9 0.6" />
          <path d="M48 104 l4.6 -1 M67.4 103 l4.6 1" stroke={dark} strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
          <rect x={59.2} y={88.4} width={1.6} height={2.8} rx={0.5} fill="#C9C2B4" stroke={LINE} strokeWidth={0.5} />
        </g>
      )}
      {a.top === "chore" && (
        <g>
          {/* a French work jacket: small point collar, open over a tee, three patch pockets */}
          <path d="M54.4 85.2 Q57 104 58.8 123.4 H61.2 Q63 104 65.6 85.2 Q60 88.6 54.4 85.2 Z" fill="#F7F5F0" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M53.8 84.8 Q51.8 88.4 51.4 92.4 L56 93.8 Q55 89.6 53.8 84.8 Z M66.2 84.8 Q68.2 88.4 68.6 92.4 L64 93.8 Q65 89.6 66.2 84.8 Z" fill={shade(col, -12)} stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M46 99.4 h6.6 v5.8 h-6.6 Z M45.6 111 h8.4 v7 h-8.4 Z M66 111 h8.4 v7 h-8.4 Z" fill={shade(col, -4)} stroke={dark} strokeWidth={0.9} strokeLinejoin="round" opacity={0.85} />
          {[100, 107, 114, 120].map((y) => (
            <circle key={y} cx={57.6} cy={y} r={0.9} fill={shade(col, -38)} stroke={LINE} strokeWidth={0.4} />
          ))}
        </g>
      )}
      {a.top === "turtle" && (
        <g>
          {/* a rolled turtleneck: a ribbed tube folded over at the neck */}
          <path d="M52.8 79.4 Q60 81.4 67.2 79.4 L67.8 88 Q60 91.4 52.2 88 Z" fill={shade(col, -4)} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          {[54.6, 56.8, 59, 61.2, 63.4, 65.6].map((x) => (
            <path key={x} d={`M${x} ${80.6 + Math.abs(x - 60) * 0.05} V${88.6 + (60 - Math.abs(x - 60)) * 0.04}`} stroke={dark} strokeWidth={0.7} opacity={0.45} />
          ))}
          <path d="M52.6 84 Q60 86.6 67.4 84" fill="none" stroke={dark} strokeWidth={1.1} opacity={0.55} />
          <path d="M43.8 119.6 Q60 121.4 76.2 119.6" fill="none" stroke={dark} strokeWidth={3} strokeDasharray="0.9 0.6" opacity={0.55} />
        </g>
      )}
      {a.top === "vneck" && (
        <g>
          {/* a V-neck sweater over a white shirt collar */}
          <path d="M53.8 85.2 L60 98 L66.2 85.2 Q60 87.8 53.8 85.2 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M53.6 84.6 L60 91.2 L57.4 93.6 L51.8 87.6 Z M66.4 84.6 L60 91.2 L62.6 93.6 L68.2 87.6 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M53.2 85 L60 99.2 L66.8 85" fill="none" stroke={dark} strokeWidth={2.8} strokeLinejoin="round" strokeDasharray="0.9 0.6" />
          <path d="M53 84.6 L60 99.8 L67 84.6" fill="none" stroke={LINE} strokeWidth={1} strokeLinejoin="round" opacity={0.7} />
          <path d="M43.8 119.6 Q60 121.4 76.2 119.6" fill="none" stroke={dark} strokeWidth={3} strokeDasharray="0.9 0.6" opacity={0.55} />
        </g>
      )}
      {a.top === "knitvest" && (
        <g>
          {/* a knit vest over a white shirt: the shirt's collar and the deep V */}
          <path d="M53.8 85.2 L60 101 L66.2 85.2 Q60 87.8 53.8 85.2 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M60 89.4 V101" stroke="#D9D2C4" strokeWidth={0.8} />
          <path d="M53.6 84.6 L60 91 L57.4 93.4 L51.8 87.4 Z M66.4 84.6 L60 91 L62.6 93.4 L68.2 87.4 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M53.2 86 L60 102 L66.8 86" fill="none" stroke={dark} strokeWidth={2.6} strokeLinejoin="round" strokeDasharray="0.9 0.6" />
          {/* armholes: the vest stops at the shoulder */}
          <path d="M44.2 91 Q47.6 95 47.4 101 M75.8 91 Q72.4 95 72.6 101" fill="none" stroke={dark} strokeWidth={2.2} strokeDasharray="0.9 0.6" />
          {/* a cable down each side of the front */}
          <path d="M51 104 q1.4 2 0 4 q-1.4 2 0 4 q1.4 2 0 4 M69 104 q1.4 2 0 4 q-1.4 2 0 4 q1.4 2 0 4" fill="none" stroke={light} strokeWidth={1.3} opacity={0.8} />
          <path d="M43.8 119.6 Q60 121.4 76.2 119.6" fill="none" stroke={dark} strokeWidth={3} strokeDasharray="0.9 0.6" opacity={0.55} />
        </g>
      )}
      {a.top === "flannel" && (
        <g>
          {/* a check flannel shirt: collar, placket, two flap pockets */}
          <path d="M60 92 V123.2" stroke={dark} strokeWidth={1.1} />
          <path d="M53.6 85 L60 92.4 L57.2 95 L51.4 88.4 Z M66.4 85 L60 92.4 L62.8 95 L68.6 88.4 Z" fill={col} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          {[100, 107.4, 114.8].map((y) => (
            <circle key={y} cx={61.6} cy={y} r={0.95} fill="#F2EEE4" stroke={dark} strokeWidth={0.4} />
          ))}
          <path d="M47.4 97.6 h6 v5.6 h-6 Z M66.6 97.6 h6 v5.6 h-6 Z" fill={col} stroke={dark} strokeWidth={0.9} opacity={0.95} />
          <path d="M47.4 97.6 h6 v2 l-3 1 l-3 -1 Z M66.6 97.6 h6 v2 l-3 1 l-3 -1 Z" fill={shade(col, -10)} stroke={LINE} strokeWidth={0.7} strokeLinejoin="round" />
        </g>
      )}
      {a.top === "trench" && (
        <g>
          {/* a trench coat: wide lapels open over a white shirt, double-breasted
              buttons, a storm flap, shoulder straps and a belt at the waist */}
          <path d="M54 85.2 Q57 96 59.4 104 H60.6 Q63 96 66 85.2 Q60 88.6 54 85.2 Z" fill="#FBF8F1" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M53.8 85 Q51 89.6 50.6 95.4 L55.6 99.4 Q58 101.6 59.4 104 Q56.6 95 55.6 88 Z" fill={shade(col, -8)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M66.2 85 Q69 89.6 69.4 95.4 L64.4 99.4 Q62 101.6 60.6 104 Q63.4 95 64.4 88 Z" fill={shade(col, -2)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M66.6 89.6 L72.4 92 L71.6 99 L66 97.4 Z" fill={shade(col, -4)} stroke={dark} strokeWidth={0.8} strokeLinejoin="round" opacity={0.9} />
          <path d="M45.4 87.6 L51.6 86.4 M74.6 87.6 L68.4 86.4" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M60.6 104 L63.6 123.2" stroke={LINE} strokeWidth={1.1} />
          {[[55.4, 106.6], [64.6, 106.6], [55.4, 116.6], [64.6, 116.6]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={1.1} fill={shade(col, -40)} stroke={LINE} strokeWidth={0.4} />
          ))}
          <path d="M43.6 110.2 H76.4 V113.4 H43.6 Z" fill={shade(col, -6)} stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <rect x={57.6} y={109.4} width={4.8} height={4.8} rx={0.6} fill="none" stroke={shade(col, -45)} strokeWidth={1} />
          <path d="M60 111.8 h3" stroke={shade(col, -45)} strokeWidth={0.9} />
        </g>
      )}
      {a.top === "pcoat" && (
        <g>
          {/* a pea coat: a big wool collar, six anchor buttons, slash pockets */}
          <path d="M54.6 85.2 Q57.6 90 59 93.4 H61 Q62.4 90 65.4 85.2 Q60 88 54.6 85.2 Z" fill={shade(col, 30)} stroke={LINE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M53.4 84.4 Q49.4 88.4 48.6 94.4 L55 97.6 Q57.6 99.6 59 93.4 Q55.6 89.6 53.4 84.4 Z" fill={shade(col, -10)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M66.6 84.4 Q70.6 88.4 71.4 94.4 L65 97.6 Q62.4 99.6 61 93.4 Q64.4 89.6 66.6 84.4 Z" fill={shade(col, -4)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M59 93.4 Q63 104 63.4 123.2" fill="none" stroke={LINE} strokeWidth={1.1} />
          {[101, 109, 117].map((y) => (
            <g key={y}>
              <circle cx={55.6} cy={y} r={1.4} fill={shade(col, -32)} stroke={LINE} strokeWidth={0.5} />
              <circle cx={66.2} cy={y} r={1.4} fill={shade(col, -32)} stroke={LINE} strokeWidth={0.5} />
              <path d={`M55.6 ${y - 0.6} v1.2 M66.2 ${y - 0.6} v1.2`} stroke={shade(col, 25)} strokeWidth={0.4} />
            </g>
          ))}
          <path d="M45.6 108 L48.4 116 M74.4 108 L71.6 116" stroke={dark} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      )}
      {a.top === "track" && (
        <g>
          {/* a track jacket: stand collar, a full zip, a stripe down each side */}
          <path d="M52.6 83.6 Q60 87.8 67.4 83.6 L67.6 87.6 Q60 91.6 52.4 87.6 Z" fill={col} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M52.8 86.2 Q60 90 67.2 86.2" fill="none" stroke="#FBF8F1" strokeWidth={0.9} />
          <path d="M60 89.4 V123.2" stroke="#C9C2B4" strokeWidth={1.3} />
          <path d="M60 89.4 V123.2" stroke={LINE} strokeWidth={0.5} strokeDasharray="0.8 0.8" />
          <rect x={59.1} y={90.4} width={1.8} height={3} rx={0.5} fill="#C9C2B4" stroke={LINE} strokeWidth={0.5} />
          <path d="M44.6 92 V121 M75.4 92 V121" stroke="#FBF8F1" strokeWidth={1.2} />
          <path d="M43.6 119.6 Q60 121.6 76.4 119.6" fill="none" stroke={dark} strokeWidth={2.4} opacity={0.5} />
        </g>
      )}
      {a.top === "fleecezip" && (
        <g>
          {/* a fleece jacket: a contrast yoke over the shoulders, stand collar, zip, a zipped chest pocket */}
          <path d="M43.8 92 Q43.6 86.6 49.4 85.6 L53.6 85 Q60 86.6 66.4 85 L70.6 85.6 Q76.4 86.6 76.2 92 L76.3 96 Q60 99.4 43.7 96 Z" fill={shade(col, -26)} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M52.4 83.2 Q60 87.6 67.6 83.2 L67.8 87.8 Q60 92 52.2 87.8 Z" fill={shade(col, -26)} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M60 89.6 V123.2" stroke={LINE} strokeWidth={1.4} />
          <rect x={59} y={90.6} width={2} height={3.2} rx={0.6} fill="#2B2B2E" />
          <path d="M65 102 l6.4 -1.2" stroke={LINE} strokeWidth={1} strokeLinecap="round" />
          <path d="M43.6 119.4 Q60 121.4 76.4 119.4" fill="none" stroke={shade(col, -26)} strokeWidth={2.4} />
        </g>
      )}
      {a.top === "yukata" && (
        <g>
          {/* a yukata: left side over right, the collar band crossing down to
              the obi, a wide obi tied at the waist */}
          <path d="M53.6 85 Q57 92 60.6 99" fill="none" stroke={LINE} strokeWidth={1.2} />
          <path d="M66.4 85 Q61 94 56 108" fill="none" stroke={shade(col, -30)} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M66.4 85 Q61 94 56 108" fill="none" stroke={LINE} strokeWidth={0.8} transform="translate(1.8 0)" />
          <path d="M53.6 85 Q55.6 88.4 57.6 91" fill="none" stroke={shade(col, -30)} strokeWidth={3} strokeLinecap="round" />
          <path d="M43.6 106.6 Q60 108.2 76.4 106.6 V114.4 Q60 116 43.6 114.4 Z" fill={obi(col)} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M43.8 110.4 Q60 112 76.2 110.4" fill="none" stroke={shade(obi(col), -25)} strokeWidth={0.8} />
          <path d="M57 116 Q60 120 63 116" fill="none" stroke={shade(obi(col), -25)} strokeWidth={1} />
        </g>
      )}
    </g>
  );
}

/** The obi on a yukata: warm on a dark yukata, deep green on a light one. */
function obi(col: string): string {
  const n = parseInt(col.slice(1), 16);
  const lum = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
  return lum < 120 ? "#E0915C" : "#233d30";
}

/** One pair of trousers (or shorts, or a skirt), not two sticks: a waist,
 *  legs that taper a little, creases, and sneakers. */
function Legs({ a, skin, hipY: H, gid }: { a: AvatarConfig; skin: string; hipY: number; gid: string }) {
  const col = BOTTOM_COLORS[a.bottomColor];
  const dark = shade(col, -30);
  const light = shade(col, 20);
  const F = 159.5;
  const skinLeg = (x: number, from: number) => (
    <g key={x}>
      <path d={`M${x} ${from} V${F}`} stroke={LINE} strokeWidth={10.2} strokeLinecap="round" />
      <path d={`M${x} ${from} V${F}`} stroke={skin} strokeWidth={6.6} strokeLinecap="round" />
    </g>
  );
  const pantsTo = (y: number, open: boolean) =>
    `M43.8 ${H} H76.2 L${open ? 77.2 : 75.6} ${y} Q${open ? 77 : 75.4} ${y + 1.2} ${open ? 75.8 : 74.4} ${y + 1.2} H${open ? 62.6 : 63.6} Q${open ? 61.8 : 62.6} ${y + 1.2} ${open ? 61.7 : 62.4} ${y} L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L${open ? 58.3 : 57.6} ${y} Q${open ? 58.2 : 57.4} ${y + 1.2} ${open ? 57.4 : 56.4} ${y + 1.2} H${open ? 44.2 : 45.6} Q${open ? 43 : 44.6} ${y + 1.2} ${open ? 42.8 : 44.4} ${y} Z`;
  return (
    <g>
      {a.bottom === "baggy" && <Shoes a={a} skin={skin} />}
      {!["pants", "baggy", "cargo", "cords"].includes(a.bottom) && (
        <>
          {skinLeg(51, H + 8)}
          {skinLeg(69, H + 8)}
        </>
      )}
      {(a.bottom === "pants" || a.bottom === "jeans") && (
        <g>
          <path d={pantsTo(F - 1, false)} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          {a.bottom === "jeans" && <path d={pantsTo(F - 1, false)} fill={`url(#${gid}-denim)`} />}
          <path d={pantsTo(F - 1, false)} fill={`url(#${gid}-legs)`} />
          <path d={`M70 ${H + 6} Q71 ${(H + F) / 2} 69.6 ${F - 3}`} fill="none" stroke={dark} strokeWidth={2.6} strokeLinecap="round" opacity={0.22} />
          <path d={`M49 ${H + 8} Q48.6 ${(H + F) / 2} 49.4 ${F - 4}`} fill="none" stroke={light} strokeWidth={1.6} strokeLinecap="round" opacity={0.25} />
          <path d={`M52 ${(H + F) / 2 + 2} q2 1 4 0 M64 ${(H + F) / 2 + 3} q2 1 4 0`} fill="none" stroke={dark} strokeWidth={1.1} strokeLinecap="round" opacity={0.25} />
        </g>
      )}
      {/* Socks, where the trousers stop short of the shoe. */}
      {a.socks !== "none" && ["chinos", "slim", "shorts", "skirt", "jogger", "wide", "pleated"].includes(a.bottom) && (
        <g>
          {[51, 69].map((x) => {
            const top = ["shorts", "skirt", "pleated"].includes(a.bottom) ? 147 : F - 11;
            const c = SOCK_COLORS[a.socks];
            return (
              <g key={x}>
                <path d={`M${x - 3.6} ${top} H${x + 3.6} V160 H${x - 3.6} Z`} fill={c} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
                <path d={`M${x - 3.6} ${top + 1.4} H${x + 3.6}`} stroke={shade(c, -18)} strokeWidth={1} opacity={0.7} />
                {a.socks === "stripe" && (
                  <path d={`M${x - 3.6} ${top + 3.4} H${x + 3.6} M${x - 3.6} ${top + 5.6} H${x + 3.6}`} stroke="#6E2333" strokeWidth={1.3} />
                )}
              </g>
            );
          })}
        </g>
      )}
      {a.bottom === "slacks" && (
        <g>
          {/* dress trousers: a sharp crease down the middle of each leg, a slight break over the shoe */}
          <path d={pantsTo(F + 0.4, false)} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={pantsTo(F + 0.4, false)} fill={`url(#${gid}-legs)`} />
          <path d={pantsTo(F + 0.4, false)} fill={`url(#${gid}-twill)`} opacity={0.45} />
          <path d={`M51 ${H + 4} V${F - 1} M69 ${H + 4} V${F - 1}`} stroke={light} strokeWidth={1.1} opacity={0.75} />
          <path d={`M51.7 ${H + 4} V${F - 1} M69.7 ${H + 4} V${F - 1}`} stroke={dark} strokeWidth={0.7} opacity={0.5} />
          <path d={`M46 ${F - 2.4} q5 1.6 10 0 M64 ${F - 2.4} q5 1.6 10 0`} fill="none" stroke={dark} strokeWidth={0.9} opacity={0.45} />
        </g>
      )}
      {a.bottom === "chinos" && (
        <g>
          {/* cut to the ankle: a pressed crease, slant pockets, a clean hem */}
          <path d={pantsTo(F - 9.4, false)} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={pantsTo(F - 9.4, false)} fill={`url(#${gid}-legs)`} />
          <path d={`M51 ${H + 6} V${F - 10.8} M69 ${H + 6} V${F - 10.8}`} stroke={light} strokeWidth={1} opacity={0.7} />
          <path d={`M51.6 ${H + 6} V${F - 10.8} M69.6 ${H + 6} V${F - 10.8}`} stroke={dark} strokeWidth={0.8} opacity={0.45} />
          <path d={`M45 ${H + 1} L48.4 ${H + 7} M75 ${H + 1} L71.6 ${H + 7}`} stroke={dark} strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
          <path d={`M43.8 ${H + 2.4} H76.2`} stroke={dark} strokeWidth={0.8} opacity={0.5} />
        </g>
      )}
      {a.bottom === "slim" && (
        <g>
          {/* close through the leg and narrow at the ankle */}
          <path d={`M43.8 ${H} H76.2 L74.4 ${F - 10.4} Q74.2 ${F - 9.2} 73 ${F - 9.2} H64.6 Q63.6 ${F - 9.2} 63.4 ${F - 10.4} L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L56.6 ${F - 10.4} Q56.4 ${F - 9.2} 55.4 ${F - 9.2} H47 Q45.8 ${F - 9.2} 45.6 ${F - 10.4} Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M43.8 ${H} H76.2 L74.4 ${F - 10.4} Q74.2 ${F - 9.2} 73 ${F - 9.2} H64.6 Q63.6 ${F - 9.2} 63.4 ${F - 10.4} L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L56.6 ${F - 10.4} Q56.4 ${F - 9.2} 55.4 ${F - 9.2} H47 Q45.8 ${F - 9.2} 45.6 ${F - 10.4} Z`} fill={`url(#${gid}-legs)`} />
          <path d={`M50 ${H + 20} q2 1 4 0 M50 ${F - 15} q2 1 4 0 M66 ${H + 22} q2 1 4 0`} fill="none" stroke={dark} strokeWidth={1} strokeLinecap="round" opacity={0.55} />
        </g>
      )}
      {a.bottom === "baggy" && (
        <g>
          {/* wide all the way down, breaking over the shoe in soft folds */}
          <path d={`M43.4 ${H} H76.6 L79.4 ${F + 1.6} Q79.2 ${F + 3} 77.6 ${F + 3} H63.2 Q61.6 ${F + 3} 61.6 ${F + 1.6} L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L58.4 ${F + 1.6} Q58.4 ${F + 3} 56.8 ${F + 3} H42.4 Q40.8 ${F + 3} 40.6 ${F + 1.6} Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M43.4 ${H} H76.6 L79.4 ${F + 1.6} Q79.2 ${F + 3} 77.6 ${F + 3} H63.2 Q61.6 ${F + 3} 61.6 ${F + 1.6} L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L58.4 ${F + 1.6} Q58.4 ${F + 3} 56.8 ${F + 3} H42.4 Q40.8 ${F + 3} 40.6 ${F + 1.6} Z`} fill={`url(#${gid}-legs)`} />
          <path d={`M47 ${H + 14} Q49 ${(H + F) / 2} 46.6 ${F - 6} M72.6 ${H + 14} Q71 ${(H + F) / 2} 73.6 ${F - 6}`} fill="none" stroke={dark} strokeWidth={1.2} strokeLinecap="round" opacity={0.5} />
          <path d={`M42 ${F - 4} q4 -2 8 0 q3 1.6 6 0 M63 ${F - 4} q4 -2 8 0 q3 1.6 6 0`} fill="none" stroke={dark} strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
          <path d={`M44 ${F - 0.6} q5 -1.4 10 0 M65 ${F - 0.6} q5 -1.4 10 0`} fill="none" stroke={light} strokeWidth={1} strokeLinecap="round" opacity={0.6} />
        </g>
      )}
      {a.bottom === "shorts" && (
        <g>
          <path d={pantsTo(H + 13, true)} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M43 ${H + 10.6} H57.6 M62.4 ${H + 10.6} H77`} stroke={dark} strokeWidth={1.2} opacity={0.6} />
        </g>
      )}
      {a.bottom === "skirt" && (
        <g>
          <path d={`M43.6 ${H} H76.4 L81 ${H + 15} Q60 ${H + 18.6} 39 ${H + 15} Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M50 ${H + 2} L47.6 ${H + 16.6} M60 ${H + 2} V${H + 17.6} M70 ${H + 2} L72.4 ${H + 16.6}`} stroke={dark} strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
          <path d={`M75 ${H + 2} L80 ${H + 14.6}`} stroke={dark} strokeWidth={3} strokeLinecap="round" opacity={0.3} />
        </g>
      )}
      {a.bottom === "jeans" && (
        <g>
          {/* front pockets, a coin pocket, gold stitching and rolled cuffs */}
          <path d={`M45.4 ${H + 1.6} Q49 ${H + 6} 52.6 ${H + 1.6} M67.4 ${H + 1.6} Q71 ${H + 6} 74.6 ${H + 1.6}`} fill="none" stroke="#D9A441" strokeWidth={1} strokeDasharray="1.4 1" />
          <path d={`M52.6 ${H + 6} V${F - 6} M67.4 ${H + 6} V${F - 6}`} stroke="#D9A441" strokeWidth={0.8} strokeDasharray="1.4 1.2" opacity={0.8} />
          <path d={`M44.6 ${F - 4.6} H57.8 V${F} H44.4 Z M62.2 ${F - 4.6} H75.4 L75.6 ${F} H62.4 Z`} fill={light} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
        </g>
      )}
      {(a.bottom === "cargo" || a.bottom === "cords") && (
        <g>
          <path d={pantsTo(F - 1, false)} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          {a.bottom === "cords" && <path d={pantsTo(F - 1, false)} fill={`url(#${gid}-cord)`} />}
          <path d={pantsTo(F - 1, false)} fill={`url(#${gid}-legs)`} />
          {a.bottom === "cargo" ? (
            <g>
              {/* bellows pockets with flaps on the outside of each thigh */}
              <path d={`M44.4 ${H + 16} h6.4 v8.6 h-6.4 Z M69.2 ${H + 16} h6.4 v8.6 h-6.4 Z`} fill={shade(col, -4)} stroke={LINE} strokeWidth={1} strokeLinejoin="round" />
              <path d={`M44.2 ${H + 15} h6.8 v2.6 h-6.8 Z M69 ${H + 15} h6.8 v2.6 h-6.8 Z`} fill={shade(col, -12)} stroke={LINE} strokeWidth={0.9} strokeLinejoin="round" />
              <path d={`M45 ${H + 1} L48.4 ${H + 7} M75 ${H + 1} L71.6 ${H + 7}`} stroke={dark} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
              <path d={`M47 ${F - 5} q4 -1.4 8 0 M65 ${F - 5} q4 -1.4 8 0`} fill="none" stroke={dark} strokeWidth={1} strokeLinecap="round" opacity={0.5} />
            </g>
          ) : (
            <path d={`M45 ${H + 1} L48.4 ${H + 7} M75 ${H + 1} L71.6 ${H + 7}`} stroke={dark} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
          )}
        </g>
      )}
      {a.bottom === "jogger" && (
        <g>
          {/* joggers: a drawstring waist, tapered to ribbed cuffs at the ankle */}
          <path d={`M43.8 ${H} H76.2 L74.2 ${F - 13} H63.6 L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L56.4 ${F - 13} H45.8 Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M43.8 ${H} H76.2 L74.2 ${F - 13} H63.6 L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L56.4 ${F - 13} H45.8 Z`} fill={`url(#${gid}-fleece)`} />
          <path d={`M43.8 ${H} H76.2 L74.2 ${F - 13} H63.6 L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L56.4 ${F - 13} H45.8 Z`} fill={`url(#${gid}-legs)`} />
          <path d={`M46 ${F - 13.4} h10.2 l-.4 4 h-9.4 Z M63.8 ${F - 13.4} h10.2 l-.4 4 h-9.4 Z`} fill={shade(col, -10)} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d={`M46.4 ${F - 11.4} h9.4 M64.2 ${F - 11.4} h9.4`} stroke={dark} strokeWidth={1.8} strokeDasharray="0.8 0.6" opacity={0.6} />
          <path d={`M58.4 ${H + 1.6} q-1 4 -2.4 6 M61.6 ${H + 1.6} q1 4 2.4 6`} fill="none" stroke="#FBF8F1" strokeWidth={1} strokeLinecap="round" />
          <path d={`M48 ${H + 18} q3 1 6 0 M66 ${H + 20} q3 1 6 0`} fill="none" stroke={dark} strokeWidth={1} strokeLinecap="round" opacity={0.5} />
        </g>
      )}
      {a.bottom === "wide" && (
        <g>
          {/* wide-leg trousers, cropped above the ankle, with a pressed crease */}
          <path d={`M43.6 ${H} H76.4 L79 ${F - 5.6} H62.4 L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L57.6 ${F - 5.6} H41 Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M43.6 ${H} H76.4 L79 ${F - 5.6} H62.4 L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L57.6 ${F - 5.6} H41 Z`} fill={`url(#${gid}-legs)`} />
          <path d={`M43.6 ${H} H76.4 L79 ${F - 5.6} H62.4 L61.2 ${H + 11} Q60 ${H + 13} 58.8 ${H + 11} L57.6 ${F - 5.6} H41 Z`} fill={`url(#${gid}-twill)`} opacity={0.4} />
          <path d={`M50.2 ${H + 4} L49.4 ${F - 7} M69.8 ${H + 4} L70.6 ${F - 7}`} stroke={light} strokeWidth={1} opacity={0.6} />
          <path d={`M50.9 ${H + 4} L50.1 ${F - 7} M70.5 ${H + 4} L71.3 ${F - 7}`} stroke={dark} strokeWidth={0.7} opacity={0.45} />
          <path d={`M46 ${H} V${H + 4} M54 ${H} V${H + 4} M66 ${H} V${H + 4} M74 ${H} V${H + 4}`} stroke={dark} strokeWidth={0.8} opacity={0.5} />
        </g>
      )}
      {a.bottom === "pleated" && (
        <g>
          {/* a long pleated skirt, to mid-calf */}
          <path d={`M43.6 ${H} H76.4 L82 ${H + 29} Q60 ${H + 32} 38 ${H + 29} Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M43.6 ${H} H76.4 L82 ${H + 29} Q60 ${H + 32} 38 ${H + 29} Z`} fill={`url(#${gid}-legs)`} />
          {[-15, -9, -3, 3, 9, 15].map((o) => (
            <path key={o} d={`M${60 + o * 0.95} ${H + 2.4} L${60 + o * 1.4} ${H + 30}`} stroke={o < 0 ? light : dark} strokeWidth={1} opacity={0.5} />
          ))}
          <path d={`M43.6 ${H + 2.4} H76.4`} stroke={dark} strokeWidth={1} opacity={0.5} />
        </g>
      )}
      {a.bottom !== "baggy" && <Shoes a={a} skin={skin} />}
    </g>
  );
}

/**
 * Shoes seen from the front, as the rest of the body is: a rounded toe box,
 * the sole as a band underneath, the throat and laces on top. Each foot turns
 * out a little, the way people stand. Light from the upper left, so leather
 * shines on the left of each toe.
 */
function Shoes({ a, skin }: { a: AvatarConfig; skin: string }) {
  const toe = (x: number, top = 157.6) => `M${x - 7} 165 Q${x - 7.6} ${top + 1.4} ${x} ${top} Q${x + 7.6} ${top + 1.4} ${x + 7} 165 Z`;
  const tall = (x: number, top: number) => `M${x - 6.4} 165 L${x - 5.8} ${top} H${x + 5.8} L${x + 6.4} 165 Z`;
  const sole = (x: number, c: string) => <rect x={x - 7.6} y={164.2} width={15.2} height={2.4} rx={1.1} fill={c} stroke={LINE} strokeWidth={1.2} />;
  const shine = (x: number, y = 160.6) => (
    <>
      <path d={`M${x - 4.6} ${y + 2} Q${x - 4.2} ${y - 0.6} ${x - 1.6} ${y - 1.4}`} fill="none" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.55} />
      <circle cx={x - 3.2} cy={y - 0.4} r={0.6} fill="#fff" opacity={0.8} />
    </>
  );
  return (
    <>
      {[51, 69].map((x) => {
        const out = x < 60 ? -1 : 1;
        const body = (() => {
          switch (a.shoes) {
            case "hightops":
              return (
                <>
                  <path d={tall(x, 150.8)} fill="#B23A3A" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={toe(x, 158.6)} fill="#B23A3A" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x - 6.8} 162 Q${x} 159.4 ${x + 6.8} 162 L${x + 7} 165 H${x - 7} Z`} fill={CREAM} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
                  <path d={`M${x - 2.6} 152.4 l5.2 1.6 M${x + 2.6} 152.4 l-5.2 1.6 M${x - 2.6} 155 l5.2 1.6 M${x + 2.6} 155 l-5.2 1.6`} stroke={CREAM} strokeWidth={1} strokeLinecap="round" />
                  <circle cx={x + 5 * out} cy={154} r={1.9} fill={CREAM} stroke={LINE} strokeWidth={0.8} />
                  {sole(x, CREAM)}
                </>
              );
            case "boots":
              return (
                <>
                  <path d={tall(x, 150.4)} fill="#7A4A22" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={toe(x, 158.2)} fill="#7A4A22" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x - 2.4} 151.6 L${x + 2.4} 154 M${x + 2.4} 151.6 L${x - 2.4} 154 M${x - 2.4} 154.8 L${x + 2.4} 157.2 M${x + 2.4} 154.8 L${x - 2.4} 157.2`} stroke="#E9D9C0" strokeWidth={0.8} strokeLinecap="round" />
                  <path d={`M${x - 5.8} 152.6 H${x + 5.8}`} stroke="#9A6234" strokeWidth={1.2} />
                  {shine(x, 161)}
                  {sole(x, "#4A2C14")}
                </>
              );
            case "loafers":
              return (
                <>
                  <path d={toe(x)} fill="#3A2A22" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x - 4.6} 160.6 Q${x} 162.6 ${x + 4.6} 160.6`} fill="none" stroke="#6B4A36" strokeWidth={1.6} strokeLinecap="round" />
                  <path d={`M${x - 1.6} 160.8 h3.2`} stroke="#1E140F" strokeWidth={1.2} strokeLinecap="round" />
                  {shine(x)}
                  {sole(x, "#1E140F")}
                </>
              );
            case "derby":
              return (
                <>
                  <path d={toe(x)} fill="#7A4A26" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x - 3.6} 158.2 L${x} 162.4 L${x + 3.6} 158.2`} fill="#5E3820" stroke="#4E2E16" strokeWidth={0.9} strokeLinejoin="round" />
                  <path d={`M${x - 2.2} 159.2 h4.4 M${x - 1.4} 160.6 h2.8`} stroke="#E9D9C0" strokeWidth={0.8} strokeLinecap="round" />
                  <path d={`M${x - 6} 163.2 Q${x} 161.4 ${x + 6} 163.2`} fill="none" stroke="#4E2E16" strokeWidth={0.8} opacity={0.7} />
                  {shine(x, 161.4)}
                  {sole(x, "#3A2416")}
                </>
              );
            case "chelsea":
              return (
                <>
                  <path d={tall(x, 151)} fill="#3E2A1E" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={toe(x, 158.4)} fill="#3E2A1E" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x + 3.2 * out} 151.6 Q${x + 5.4 * out} 155 ${x + 6 * out} 158.6 L${x + 4.4 * out} 158.8 Q${x + 3.6 * out} 155 ${x + 1.6 * out} 151.6 Z`} fill="#25201C" />
                  <path d={`M${x} 151 v-2.2`} stroke="#3E2A1E" strokeWidth={2.2} strokeLinecap="round" />
                  {shine(x, 161.2)}
                  {sole(x, "#1E1410")}
                </>
              );
            case "runner":
              return (
                <>
                  {/* a running shoe: mesh upper, a colour flash, a thick foam sole */}
                  <path d={toe(x, 157.2)} fill="#E6E4DF" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x - 6.6} 162.2 Q${x - 2} 159.4 ${x + 1.4} 160.6 Q${x + 4} 161.6 ${x + 6.8} 160.8`} fill="none" stroke="#4B7FC4" strokeWidth={1.6} strokeLinecap="round" />
                  <path d={`M${x - 2.2} 158.4 h4.4 M${x - 1.8} 159.8 h3.6`} stroke="#9A988F" strokeWidth={0.9} strokeLinecap="round" />
                  <rect x={x - 7.8} y={163.4} width={15.6} height={3.4} rx={1.5} fill="#FBF8F1" stroke={LINE} strokeWidth={1.2} />
                  <path d={`M${x - 7} 165.6 H${x + 7}`} stroke="#E0915C" strokeWidth={1} />
                </>
              );
            case "canvas":
              return (
                <>
                  {/* a low canvas sneaker: black upper, white rubber toe cap and foxing */}
                  <path d={toe(x, 157.8)} fill="#2B2B2E" stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x - 6.8} 162.4 Q${x} 159.6 ${x + 6.8} 162.4 L${x + 7} 165 H${x - 7} Z`} fill="#F7F5F0" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
                  <path d={`M${x - 3.6} 162.6 Q${x} 161 ${x + 3.6} 162.6`} fill="none" stroke={LINE} strokeWidth={0.6} opacity={0.5} />
                  <path d={`M${x - 2.4} 158.8 h4.8 M${x - 2} 160.2 h4`} stroke="#F7F5F0" strokeWidth={0.9} strokeLinecap="round" />
                  {sole(x, "#F2EEE4")}
                </>
              );
            case "geta":
              return (
                <>
                  {/* geta: a bare foot (or a white sock) on a wooden board with two teeth, a red thong */}
                  <path d={toe(x, 158.6)} fill={a.socks === "none" ? skin : SOCK_COLORS[a.socks] ?? skin} stroke={LINE} strokeWidth={1.7} strokeLinejoin="round" />
                  <rect x={x - 7.8} y={163.6} width={15.6} height={2} rx={0.6} fill="#C9A47C" stroke={LINE} strokeWidth={1.1} />
                  <path d={`M${x - 5.6} 165.6 v2.2 M${x + 5.6} 165.6 v2.2`} stroke="#8A6A48" strokeWidth={2.2} />
                  <path d={`M${x - 6} 163.4 Q${x} 157.8 ${x + 6} 163.4`} fill="none" stroke="#B23A3A" strokeWidth={1.6} strokeLinecap="round" />
                  <path d={`M${x} 159.6 v3.6`} stroke="#B23A3A" strokeWidth={1.2} />
                </>
              );
            default:
              return (
                <>
                  <path d={toe(x)} fill={CREAM} stroke={LINE} strokeWidth={1.9} strokeLinejoin="round" />
                  <path d={`M${x - 6.6} 162.6 Q${x} 160.2 ${x + 6.6} 162.6`} fill="none" stroke={LINE} strokeWidth={0.9} opacity={0.4} />
                  <path d={`M${x - 2.4} 158.8 h4.8 M${x - 2} 160.2 h4`} stroke={shade(BOTTOM_COLORS[a.bottomColor], -10)} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
                  {sole(x, "#F2EEE4")}
                </>
              );
          }
        })();
        return (
          <g key={x} transform={`rotate(${4 * out} ${x} 166)`}>
            {body}
          </g>
        );
      })}
    </>
  );
}

/* ───────────────────────── extras (gifts) ───────────────────────── */

const star = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r : R;
    return `${(cx + rad * Math.cos(ang)).toFixed(2)},${(cy + rad * Math.sin(ang)).toFixed(2)}`;
  }).join(" ");
const heart = (cx: number, cy: number, w: number) =>
  `M${cx} ${cy + w * 0.9} C${cx - w * 1.5} ${cy - w * 0.1} ${cx - w * 0.9} ${cy - w * 1.25} ${cx} ${cy - w * 0.45} C${cx + w * 0.9} ${cy - w * 1.25} ${cx + w * 1.5} ${cy - w * 0.1} ${cx} ${cy + w * 0.9} Z`;

/** In head coordinates, over the eyes (48, 54) and (72, 54). */
function Glasses({ a }: { a: AvatarConfig }) {
  const temples = <path d="M41.2 53 L32.6 51.6 M78.8 53 L87.4 51.6" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" />;
  switch (a.glasses) {
    case "round":
      return (
        <g>
          <path d="M41.4 53 L32.6 51.6 M78.6 53 L87.4 51.6" stroke="#1F1B22" strokeWidth={1.6} strokeLinecap="round" />
          <circle cx={48} cy={54} r={6.4} fill="#fff" fillOpacity={0.12} stroke="#1F1B22" strokeWidth={2} />
          <circle cx={72} cy={54} r={6.4} fill="#fff" fillOpacity={0.12} stroke="#1F1B22" strokeWidth={2} />
          <path d="M54.4 53.4 Q60 51 65.6 53.4" fill="none" stroke="#1F1B22" strokeWidth={1.7} strokeLinecap="round" />
        </g>
      );
    case "square":
      return (
        <g>
          <path d="M40.6 52.6 L32.6 51.6 M79.4 52.6 L87.4 51.6" stroke="#1F1B22" strokeWidth={1.6} strokeLinecap="round" />
          <rect x={40.6} y={49} width={14.6} height={10.4} rx={2.4} fill="#fff" fillOpacity={0.12} stroke="#1F1B22" strokeWidth={2.1} />
          <rect x={64.8} y={49} width={14.6} height={10.4} rx={2.4} fill="#fff" fillOpacity={0.12} stroke="#1F1B22" strokeWidth={2.1} />
          <path d="M55.2 52.4 Q60 50.6 64.8 52.4" fill="none" stroke="#1F1B22" strokeWidth={1.8} />
        </g>
      );
    case "roundglasses":
      // the gift pair: thin gold wire with a warm tint
      return (
        <g>
          <path d="M41.2 53 L32.6 51.6 M78.8 53 L87.4 51.6" stroke="#B88A1E" strokeWidth={1.4} strokeLinecap="round" />
          <circle cx={48} cy={54} r={6.6} fill="#F4C542" fillOpacity={0.16} stroke="#B88A1E" strokeWidth={1.6} />
          <circle cx={72} cy={54} r={6.6} fill="#F4C542" fillOpacity={0.16} stroke="#B88A1E" strokeWidth={1.6} />
          <path d="M54.6 53.4 Q60 50.8 65.4 53.4" fill="none" stroke="#B88A1E" strokeWidth={1.4} strokeLinecap="round" />
          <path d="M44.4 50.8 q2 -1.8 4.4 -1.6 M68.4 50.8 q2 -1.8 4.4 -1.6" fill="none" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.8} />
        </g>
      );
    case "sunglasses":
      return (
        <g>
          {temples}
          <path d="M40.4 49.6 H55.4 Q56 49.6 55.8 50.8 Q55 58.6 48.2 59 Q41.4 58.6 40.2 50.8 Q40 49.6 40.4 49.6 Z" fill="#1F1B22" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M64.6 49.6 H79.6 Q80 49.6 79.8 50.8 Q78.6 58.6 71.8 59 Q65 58.6 64.2 50.8 Q64 49.6 64.6 49.6 Z" fill="#1F1B22" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M55.6 51 Q60 49.4 64.4 51" fill="none" stroke={LINE} strokeWidth={1.8} />
          <path d="M43 52 l4 -1 M67 52 l4 -1" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" opacity={0.55} />
        </g>
      );
    case "heartglasses":
      return (
        <g>
          {temples}
          <path d={heart(48, 54.4, 5.2)} fill="#F0679A" fillOpacity={0.85} stroke={LINE} strokeWidth={1.7} strokeLinejoin="round" />
          <path d={heart(72, 54.4, 5.2)} fill="#F0679A" fillOpacity={0.85} stroke={LINE} strokeWidth={1.7} strokeLinejoin="round" />
          <path d="M54.4 52.6 Q60 50.6 65.6 52.6" fill="none" stroke={LINE} strokeWidth={1.6} />
          <path d="M44 51.4 q1.2 -1.4 3 -1.4 M68 51.4 q1.2 -1.4 3 -1.4" fill="none" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.85} />
        </g>
      );
    case "starglasses":
      return (
        <g>
          {temples}
          <polygon points={star(48, 54.4, 8, 3.9)} fill="#F4C542" fillOpacity={0.9} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          <polygon points={star(72, 54.4, 8, 3.9)} fill="#F4C542" fillOpacity={0.9} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M55.4 53.2 Q60 51 64.6 53.2" fill="none" stroke={LINE} strokeWidth={1.6} />
        </g>
      );
    default:
      return null;
  }
}

/** In head coordinates; the head's top is about y 22, the hair's about y 16. */
function Hat({ a }: { a: AvatarConfig }) {
  const s = { stroke: LINE, strokeWidth: 2, strokeLinejoin: "round" as const };
  switch (a.hat) {
    case "cap":
      return (
        <g>
          <path d="M30 40 Q28 13 60 12.4 Q92 13 90 40 Q60 35 30 40 Z" fill="#2E3A55" {...s} />
          <path d="M60 12.6 V36 M44 15.6 Q42 26 42 37.4 M76 15.6 Q78 26 78 37.4" fill="none" stroke="#1F2840" strokeWidth={1.2} strokeLinecap="round" />
          <path d="M26 41.6 Q60 31.6 94 41.6 Q96 46 90 46 Q60 39.6 30 46 Q24 46 26 41.6 Z" fill="#26304A" {...s} />
          <circle cx={60} cy={12.4} r={2.2} fill="#26304A" stroke={LINE} strokeWidth={1.4} />
          <path d="M38 22 Q44 16 52 14.6" fill="none" stroke="#4A5878" strokeWidth={2.2} strokeLinecap="round" />
        </g>
      );
    case "knit":
      return (
        <g>
          <path d="M29.4 38 Q28 12.4 60 11.8 Q92 12.4 90.6 38 Z" fill="#6E6E73" {...s} />
          <path d="M44 14.6 Q42 26 43 36 M52 12.6 Q51 26 51.6 36 M60 12 V36 M68 12.6 Q69 26 68.4 36 M76 14.6 Q78 26 77 36" fill="none" stroke="#58585D" strokeWidth={1.1} strokeLinecap="round" />
          <path d="M27.6 35.6 Q60 31.4 92.4 35.6 L92 44 Q60 39.6 28 44 Z" fill="#7C7C82" {...s} />
          <path d="M37 22 Q42 15.6 50 13.8" fill="none" stroke="#8C8C92" strokeWidth={2.2} strokeLinecap="round" />
        </g>
      );
    case "beanie":
      return (
        <g>
          <path d="M29.4 38 Q28 12 60 11.4 Q92 12 90.6 38 Z" fill="#C8553D" {...s} />
          <path d="M44 14.6 Q42 26 43 36 M60 12 V36 M76 14.6 Q78 26 77 36" fill="none" stroke="#9E3F2C" strokeWidth={1.3} strokeLinecap="round" />
          <path d="M27.6 35.6 Q60 31.4 92.4 35.6 L92 44 Q60 39.6 28 44 Z" fill="#E07A5F" {...s} />
          <path d="M34 38.4 V41.4 M42 37.2 V40.2 M50 36.6 V39.6 M58 36.4 V39.4 M66 36.4 V39.4 M74 36.8 V39.8 M82 37.4 V40.4 M88 38.2 V41.2" stroke="#B5543F" strokeWidth={1.1} strokeLinecap="round" />
          <circle cx={60} cy={9.4} r={5.4} fill="#F3E6CF" {...s} />
          <path d="M37 22 Q42 15.6 50 13.8" fill="none" stroke="#E58A73" strokeWidth={2.2} strokeLinecap="round" />
        </g>
      );
    case "partyhat":
      return (
        <g transform="rotate(14 66 20)">
          <path d="M54 26 L66 -6 L78 26 Q66 29.6 54 26 Z" fill="#6FB2E8" {...s} />
          <path d="M58.6 13.6 L73.6 15.2 M56 20.8 L76.2 22.4" stroke="#F4C542" strokeWidth={3} strokeLinecap="round" />
          <circle cx={66} cy={-6.4} r={3.6} fill="#F0679A" {...s} />
        </g>
      );
    case "chefhat":
      return (
        <g>
          <path d="M38 34 Q30 26 34 16 Q38 6 48 9 Q52 0 62 2 Q72 0 76 9 Q86 6 88 16 Q90 26 82 34 Z" fill="#FFFDF7" {...s} />
          <path d="M37 30.6 H83 V39 Q60 41.6 37 39 Z" fill="#F1ECE1" {...s} />
          <path d="M50 12 Q52 20 50 28 M70 12 Q68 20 70 28" fill="none" stroke="#DDD5C6" strokeWidth={1.3} strokeLinecap="round" />
        </g>
      );
    case "headphones":
      return (
        <g>
          <path d="M28 52 Q24 12 60 11 Q96 12 92 52" fill="none" stroke={LINE} strokeWidth={6.4} strokeLinecap="round" />
          <path d="M28 52 Q24 12 60 11 Q96 12 92 52" fill="none" stroke="#3A3F4B" strokeWidth={3.4} strokeLinecap="round" />
          <rect x={23} y={46} width={11} height={17} rx={5} fill="#E0915C" {...s} />
          <rect x={86} y={46} width={11} height={17} rx={5} fill="#E0915C" {...s} />
          <path d="M26 50 v9 M89 50 v9" stroke="#F3B488" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      );
    case "bunny":
      return (
        <g>
          <path d="M44 24 Q34 -2 42 -10 Q50 -4 52 22 Z" fill="#FFFDF7" {...s} />
          <path d="M44.6 18 Q39.6 0 43 -5 Q47 0 48.6 18 Z" fill="#F7B6C8" />
          <path d="M76 24 Q86 -2 78 -10 Q70 -4 68 22 Z" fill="#FFFDF7" {...s} />
          <path d="M75.4 18 Q80.4 0 77 -5 Q73 0 71.4 18 Z" fill="#F7B6C8" />
          <path d="M31 33 Q60 12 89 33" fill="none" stroke={LINE} strokeWidth={4.6} strokeLinecap="round" />
          <path d="M31 33 Q60 12 89 33" fill="none" stroke="#F7B6C8" strokeWidth={2.2} strokeLinecap="round" />
        </g>
      );
    case "ribbon":
      return (
        <g transform="rotate(-12 78 26)">
          <path d="M78 26 L66 18 Q63 26 66 34 Z" fill="#F0679A" {...s} />
          <path d="M78 26 L90 18 Q93 26 90 34 Z" fill="#F0679A" {...s} />
          <circle cx={78} cy={26} r={3.6} fill="#D9497D" {...s} />
        </g>
      );
    case "sunflower":
      return (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx={80} cy={21} rx={3} ry={6.4} fill="#F4C542" stroke={LINE} strokeWidth={1.3} transform={`rotate(${i * 36} 80 27) translate(0 -1)`} />
          ))}
          <circle cx={80} cy={27} r={4.8} fill="#7A4A22" stroke={LINE} strokeWidth={1.5} />
          <circle cx={78.6} cy={25.6} r={1} fill="#A26A38" />
        </g>
      );
    default:
      return null;
  }
}

/** On the body, under the collar (upper-body coordinates). */
function Neck({ a }: { a: AvatarConfig }) {
  switch (a.neck) {
    case "necklace":
      return (
        <g>
          <path d="M53.6 85.4 Q60 96 66.4 85.4" fill="none" stroke="#C9A227" strokeWidth={1.1} strokeDasharray="1 0.7" strokeLinecap="round" />
          <path d="M60 92.4 L62.4 95.4 L60 98.6 L57.6 95.4 Z" fill="#7FC3E8" stroke={LINE} strokeWidth={1} strokeLinejoin="round" />
          <path d="M59.2 94.4 l1 -1" stroke="#fff" strokeWidth={0.7} strokeLinecap="round" />
        </g>
      );
    case "scarf":
      return (
        <g>
          <path d="M66.6 88 Q71.4 98 69.6 110 L63.8 110.6 Q64.6 99 61.6 90 Z" fill="#B8402B" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M64 106.6 l5.8 -0.6 M63.6 110.6 l0.4 2.4 M66 110.4 l0.3 2.6 M68.4 110.2 l0.2 2.6" stroke={LINE} strokeWidth={1.1} strokeLinecap="round" />
          <path d="M50.6 82.6 Q60 87.6 69.4 82.6 L70.8 89.6 Q60 95.6 49.2 89.6 Z" fill="#C8553D" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M51.2 86.2 Q60 91 68.8 86.2" fill="none" stroke="#E07A5F" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      );
    case "necktie":
      return (
        <g>
          <path d="M57.6 86 H62.4 L61.6 90 H58.4 Z" fill="#B23A3A" stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M58.4 90 L56.4 106.6 L60 110.4 L63.6 106.6 L61.6 90 Z" fill="#C8453F" stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M57.6 97 L62.6 94.6 M57 102.6 L63 99.8" stroke="#8E2C2A" strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
        </g>
      );
    case "bell":
      // a little bell pendant on a cord, like Obie's
      return (
        <g>
          <path d="M53.4 85.4 Q60 92.6 66.6 85.4" fill="none" stroke="#B23A3A" strokeWidth={1.6} strokeLinecap="round" />
          <circle cx={60} cy={92.8} r={3.3} fill="#F4C542" stroke={LINE} strokeWidth={1.4} />
          <path d="M57 92.6 H63" stroke={LINE} strokeWidth={0.9} />
          <circle cx={60} cy={94.2} r={0.8} fill={LINE} />
        </g>
      );
    default:
      return null;
  }
}

/* ───────────────────────── figure ───────────────────────── */

/** The part of the head each covering hat hides (tucked just inside its outline). */
const HAT_DOME: Partial<Record<AvatarConfig["hat"], string>> = {
  cap: "M23 47 Q21 3 60 3 Q99 3 97 47 Z",
  knit: "M28.8 41 Q27.6 12.8 60 12.2 Q92.4 12.8 91.2 41 Z",
  beanie: "M28.8 41 Q27.6 12.6 60 12 Q92.4 12.6 91.2 41 Z",
  chefhat: "M37.6 39 Q30 26 34.4 16 Q38 6 48 9 Q52 0.4 62 2.4 Q72 0.4 76 9 Q86 6 87.6 16 Q90 26 82.4 39 Z",
};

export function avatarView(a: AvatarConfig, crop: "full" | "face"): string {
  const ty = 42 - HEIGHT_LEG[a.height];
  return crop === "face" ? `22 ${ty + 18} 76 76` : "0 0 120 170";
}

export function AvatarFigure({
  avatar: a,
  crop = "full",
  className = "",
}: {
  avatar: AvatarConfig;
  crop?: "full" | "face";
  className?: string;
}) {
  const skin = SKINS[a.skin];
  const skinShadow = shade(skin, -34);
  const hair = HAIR_COLORS[a.hairColor];
  const ty = 42 - HEIGHT_LEG[a.height];
  const id = idOf(a);
  const covered = a.hat === "cap" || a.hat === "knit" || a.hat === "beanie" || a.hat === "chefhat";
  const topCl = topCloth(a.top);

  return (
    <svg aria-hidden focusable="false" viewBox={avatarView(a, crop)} className={className} preserveAspectRatio="xMidYMax meet" overflow="visible">
      <defs>
        {/* Under a cap / knit hat / beanie / chef's hat only the hair below the
            brim shows — no tufts poking through the top. */}
        <clipPath id={`${id}-under-hat`}>
          {/* everything except the hat's dome, so hair can still puff out at the sides */}
          <path clipRule="evenodd" d={`M-40 -40 H160 V280 H-40 Z ${HAT_DOME[a.hat] ?? HAT_DOME.knit}`} />
        </clipPath>
        {/* light on cloth: from the upper left, falling off to the right */}
        {/* light on cloth, as on a cylinder: the far edges turn away into
            shade, the light sits a little left of centre, the right side
            falls into shadow */}
        {/* matte cloth turns into shade gently; only shiny cloth has hard
            contrast between its lit middle and dark edges */}
        <linearGradient id={`${id}-cloth`} x1="0" y1="0" x2="1" y2="0.18">
          <stop offset="0" stopColor="#000" stopOpacity={glossy(topCl) ? 0.14 : 0.08} />
          <stop offset={glossy(topCl) ? 0.1 : 0.2} stopColor="#fff" stopOpacity={CLOTH_LIGHT[topCl] * (glossy(topCl) ? 0.3 : 0.6)} />
          <stop offset={glossy(topCl) ? 0.3 : 0.4} stopColor="#fff" stopOpacity={CLOTH_LIGHT[topCl]} />
          <stop offset={glossy(topCl) ? 0.52 : 0.72} stopColor="#fff" stopOpacity={0} />
          <stop offset="0.82" stopColor="#000" stopOpacity={glossy(topCl) ? 0.12 : 0.08} />
          <stop offset="1" stopColor="#000" stopOpacity={glossy(topCl) ? 0.3 : 0.2} />
        </linearGradient>
        {/* each trouser leg as its own column: the gradient repeats every 18
            units, the distance between the two legs */}
        <linearGradient id={`${id}-legs`} gradientUnits="userSpaceOnUse" x1={42} y1={0} x2={60} y2={0} spreadMethod="repeat">
          <stop offset="0" stopColor="#000" stopOpacity={0.16} />
          <stop offset="0.3" stopColor="#fff" stopOpacity={CLOTH_LIGHT[bottomCloth(a.bottom)]} />
          <stop offset="0.6" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.24} />
        </linearGradient>
        {/* knit: rows of tiny Vs, the stockinette stitch */}
        <pattern id={`${id}-knit`} width={1.9} height={1.5} patternUnits="userSpaceOnUse">
          <path d="M0.15 0.1 L0.95 1.3 L1.75 0.1" fill="none" stroke="#000" strokeWidth={0.32} opacity={0.2} />
          <path d="M0.35 0.1 L0.95 1" fill="none" stroke="#fff" strokeWidth={0.22} opacity={0.12} />
        </pattern>
        {/* fleece: a soft, uneven nap */}
        <pattern id={`${id}-fleece`} width={2.2} height={2.2} patternUnits="userSpaceOnUse">
          <circle cx={0.5} cy={0.6} r={0.22} fill="#000" opacity={0.05} />
          <circle cx={1.6} cy={1.7} r={0.24} fill="#000" opacity={0.045} />
          <circle cx={1.7} cy={0.4} r={0.2} fill="#fff" opacity={0.05} />
        </pattern>
        {/* denim: the light diagonal twill of the weft */}
        <pattern id={`${id}-denim`} width={1.6} height={1.6} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <path d="M0 0 V1.6" stroke="#fff" strokeWidth={0.4} opacity={0.14} />
        </pattern>
        {/* the neck as a column: lit on the left, shaded on the right */}
        <linearGradient id={`${id}-neck`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={0.08} />
          <stop offset="0.3" stopColor="#fff" stopOpacity={0.16} />
          <stop offset="0.6" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.2} />
        </linearGradient>
        {/* all-over prints, small and evenly spaced like real shirting */}
        {a.top === "obieprint" && (
          <pattern id={`${id}-print`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            {[[2.6, 2.6], [7.1, 7.1]].map(([x, y]) => (
              <g key={x}>
                <circle cx={x - 1.5} cy={y + 0.2} r={0.95} fill="#8E3A1C" />
                <circle cx={x + 1.5} cy={y + 0.2} r={0.95} fill="#8E3A1C" />
                <circle cx={x} cy={y} r={1.5} fill="#B5532E" />
                <circle cx={x - 0.7} cy={y - 1.3} r={0.6} fill="#C8683F" />
                <circle cx={x + 0.7} cy={y - 1.3} r={0.6} fill="#C8683F" />
                <circle cx={x - 0.5} cy={y - 0.1} r={0.22} fill="#1C110C" />
                <circle cx={x + 0.5} cy={y - 0.1} r={0.22} fill="#1C110C" />
                <ellipse cx={x} cy={y + 0.6} rx={0.32} ry={0.24} fill="#1C110C" />
              </g>
            ))}
          </pattern>
        )}
        {a.top === "dogprint" && (
          <pattern id={`${id}-print`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            {[[2.6, 2.6], [7.1, 7.1]].map(([x, y]) => (
              <g key={x}>
                <path d={`M${x - 1.6} ${y - 0.6} L${x - 1.2} ${y - 2.2} L${x - 0.3} ${y - 1.1} Z M${x + 1.6} ${y - 0.6} L${x + 1.2} ${y - 2.2} L${x + 0.3} ${y - 1.1} Z`} fill="#D9893F" />
                <circle cx={x} cy={y} r={1.55} fill="#D9893F" />
                <ellipse cx={x} cy={y + 0.6} rx={0.95} ry={0.7} fill="#FBF1DE" />
                <circle cx={x - 0.55} cy={y - 0.2} r={0.2} fill="#1C110C" />
                <circle cx={x + 0.55} cy={y - 0.2} r={0.2} fill="#1C110C" />
                <ellipse cx={x} cy={y + 0.35} rx={0.3} ry={0.2} fill="#1C110C" />
              </g>
            ))}
          </pattern>
        )}
        {a.top === "pigprint" && (
          <pattern id={`${id}-print`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            {[[2.6, 2.6], [7.1, 7.1]].map(([x, y]) => (
              <g key={x}>
                <path d={`M${x - 1.5} ${y - 0.6} L${x - 1.4} ${y - 2} L${x - 0.4} ${y - 1.3} Z M${x + 1.5} ${y - 0.6} L${x + 1.4} ${y - 2} L${x + 0.4} ${y - 1.3} Z`} fill="#E58FA0" />
                <circle cx={x} cy={y} r={1.55} fill="#F4AFBB" />
                <ellipse cx={x} cy={y + 0.45} rx={0.75} ry={0.5} fill="#E58FA0" />
                <circle cx={x - 0.25} cy={y + 0.45} r={0.14} fill="#7A3040" />
                <circle cx={x + 0.25} cy={y + 0.45} r={0.14} fill="#7A3040" />
                <circle cx={x - 0.6} cy={y - 0.45} r={0.2} fill="#1C110C" />
                <circle cx={x + 0.6} cy={y - 0.45} r={0.2} fill="#1C110C" />
              </g>
            ))}
          </pattern>
        )}
        {/* flannel: a check woven from the garment's colour */}
        {a.top === "flannel" && (
          <pattern id={`${id}-check`} width={7} height={7} patternUnits="userSpaceOnUse">
            <rect x={0} y={0} width={3} height={7} fill={shade(TOP_COLORS[a.topColor], -38)} opacity={0.45} />
            <rect x={0} y={0} width={7} height={3} fill={shade(TOP_COLORS[a.topColor], -38)} opacity={0.45} />
            <path d="M5 0 V7 M0 5 H7" stroke={shade(TOP_COLORS[a.topColor], 60)} strokeWidth={0.5} opacity={0.7} />
          </pattern>
        )}
        {/* yukata: fine vertical stripes */}
        {a.top === "yukata" && (
          <pattern id={`${id}-shima`} width={3.2} height={4} patternUnits="userSpaceOnUse">
            <path d="M0.8 0 V4" stroke={shade(TOP_COLORS[a.topColor], 55)} strokeWidth={0.5} opacity={0.75} />
            <path d="M1.6 0 V4" stroke={shade(TOP_COLORS[a.topColor], 55)} strokeWidth={0.25} opacity={0.6} />
          </pattern>
        )}
        {/* corduroy: soft vertical wales */}
        <pattern id={`${id}-cord`} width={1.4} height={4} patternUnits="userSpaceOnUse">
          <path d="M0.35 0 V4" stroke="#000" strokeWidth={0.4} opacity={0.18} />
          <path d="M0.95 0 V4" stroke="#fff" strokeWidth={0.3} opacity={0.1} />
        </pattern>
        {a.top === "aloha" && (
          <pattern id={`${id}-print`} width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
            {[[3, 3], [8, 8]].map(([x, y]) => (
              <g key={x}>
                <path d={`M${x + 1.6} ${y + 1.6} q2.4 -0.4 3 1.6 q-2 0.6 -3 -1.6 Z`} fill={shade(TOP_COLORS[a.topColor], -35)} />
                {[0, 72, 144, 216, 288].map((r) => (
                  <ellipse key={r} cx={x} cy={y - 0.8} rx={0.6} ry={0.9} transform={`rotate(${r} ${x} ${y})`} fill={obi(TOP_COLORS[a.topColor]) === "#E0915C" ? "#F7F3EA" : "#C8423A"} opacity={0.9} />
                ))}
                <circle cx={x} cy={y} r={0.32} fill="#E9C25A" />
              </g>
            ))}
          </pattern>
        )}
        {/* wool twill: fine diagonal lines, barely there */}
        <pattern id={`${id}-twill`} width={2.2} height={2.2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 V2.2" stroke="#000" strokeWidth={0.5} opacity={0.18} />
        </pattern>
        {/* a silk tie: deep wine with a sheen down the middle */}
        <linearGradient id={`${id}-silk`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5E1F2A" />
          <stop offset="0.45" stopColor="#9A3A48" />
          <stop offset="1" stopColor="#4E1822" />
        </linearGradient>
        <linearGradient id={`${id}-hairlight`} x1="0.2" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.06} />
          <stop offset="0.2" stopColor="#fff" stopOpacity={0.26} />
          <stop offset="0.32" stopColor="#fff" stopOpacity={0} />
          <stop offset="0.75" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.22} />
        </linearGradient>
        <radialGradient id={`${id}-blush`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F08C7A" stopOpacity={0.42} />
          <stop offset="1" stopColor="#F08C7A" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}-head`}>
          <ellipse cx={60} cy={50} rx={29} ry={28} />
        </clipPath>
      </defs>
      {crop === "full" && <ellipse cx={60} cy={166} rx={26} ry={3.2} fill={LINE} opacity={0.13} />}
      {crop === "full" && (
        <g transform={LEGS_T}>
          <Legs a={a} skin={skin} hipY={113.6 + ty} gid={id} />
        </g>
      )}
      <g transform={`translate(0 ${ty})`}>
        <g className="av-upper" style={pv(60, 121)}>
          <g transform={HEAD_T}>
            <g clipPath={covered ? `url(#${id}-under-hat)` : undefined}>
              <HairBack a={a} col={hair} />
            </g>
          </g>
          {/* neck */}
          <path d="M53.6 72 Q53 80 52.6 88.8 Q60 92 67.4 88.8 Q67 80 66.4 72 Z" fill={skin} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d="M53.6 72 Q53 80 52.6 88.8 Q60 92 67.4 88.8 Q67 80 66.4 72 Z" fill={`url(#${id}-neck)`} />
          <path d="M52.8 76 Q60 82 67.2 76 V73 H52.8 Z" fill={skinShadow} opacity={0.55} />
          <Arm side="l" a={a} skin={skin} gid={id} />
          <Arm side="r" a={a} skin={skin} gid={id} />
          {/* The body is a little shorter than it was drawn (scaled from the
              shoulders), and the legs start higher — legs longer than the
              body, as on a person; the arms keep their length, so the hands
              fall to the thigh. */}
          <g transform={TORSO_T}>
            <Torso a={a} gid={id} skin={skin} />
            <Neck a={a} />
          </g>
          <Arm side="l" a={a} skin={skin} gid={id} front />
          <Arm side="r" a={a} skin={skin} gid={id} front />

          <g className="av-head" style={pv(60, 78)}>
            <g transform={HEAD_T}>
            <ellipse cx={32.2} cy={56} rx={4.4} ry={5.4} fill={skin} stroke={LINE} strokeWidth={2} />
            <ellipse cx={87.8} cy={56} rx={4.4} ry={5.4} fill={skin} stroke={LINE} strokeWidth={2} />
            <path d="M31.4 54 q1.4 2 0 3.8 M88.6 54 q-1.4 2 0 3.8" fill="none" stroke={skinShadow} strokeWidth={1.3} strokeLinecap="round" />
            <ellipse cx={60} cy={50} rx={29} ry={28} fill={skin} stroke={LINE} strokeWidth={2} />
            <g clipPath={`url(#${id}-head)`}>
              {/* soft shading on the far side of the face, and the fringe's shadow */}
              <ellipse cx={92} cy={58} rx={14} ry={26} fill={skinShadow} opacity={0.18} />
              <g transform="translate(0 3.4)" opacity={0.55}>
                {hairFront(a, skinShadow, 0)}
              </g>
            </g>
            <g className="av-gaze">
              <ellipse cx={42} cy={62.5} rx={6.4} ry={3.8} fill={`url(#${id}-blush)`} />
              <ellipse cx={78} cy={62.5} rx={6.4} ry={3.8} fill={`url(#${id}-blush)`} />
              {a.extra === "freckles" && (
                <g fill={skinShadow} opacity={0.75}>
                  <circle cx={40} cy={60} r={0.8} />
                  <circle cx={43.5} cy={61.5} r={0.8} />
                  <circle cx={41.5} cy={63.6} r={0.8} />
                  <circle cx={80} cy={60} r={0.8} />
                  <circle cx={76.5} cy={61.5} r={0.8} />
                  <circle cx={78.5} cy={63.6} r={0.8} />
                </g>
              )}
              {a.extra === "mole" && <circle cx={69.5} cy={68.5} r={0.95} fill={INK} opacity={0.75} />}
              <Beard a={a} col={hair} />
              <g className="av-eye" style={pv(60, 54)}>
                <g className="av-eye-open">
                  <EyeOpen a={a} skin={skin} x={48} />
                  <EyeOpen a={a} skin={skin} x={72} />
                </g>
                <g className="av-eye-smile" opacity={0}>
                  <path d="M43.4 55.5 Q48 50 52.6 55.5 M67.4 55.5 Q72 50 76.6 55.5" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" />
                </g>
                <g className="av-eye-wide" opacity={0}>
                  <circle cx={48} cy={53.5} r={5.6} fill={INK} />
                  <circle cx={72} cy={53.5} r={5.6} fill={INK} />
                  <circle cx={49.8} cy={51.4} r={1.9} fill="#fff" />
                  <circle cx={73.8} cy={51.4} r={1.9} fill="#fff" />
                </g>
              </g>
              <Brows a={a} col={hair} />
              <path d="M61.2 54.6 Q62.4 57.6 61.8 59.6" fill="none" stroke={skinShadow} strokeWidth={1.1} strokeLinecap="round" opacity={0.35} />
              <path d="M58.5 60.5 Q60 62 61.5 60.5" fill="none" stroke={skinShadow} strokeWidth={1.6} strokeLinecap="round" />
              <circle cx={59.2} cy={58.4} r={0.7} fill="#fff" opacity={0.4} />
              {(
                <>
                  <g className="av-mouth">
                    <Mouth a={a} />
                  </g>
                  <g className="av-mouth-happy" opacity={0}>
                    <path d="M53 65 Q60 75.5 67 65 Q60 67 53 65 Z" fill="#7A2A20" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
                    <path d="M56 70.6 Q60 73.6 64 70.6 Q60 69.2 56 70.6 Z" fill="#E8836F" />
                  </g>
                  <g className="av-mouth-o" opacity={0}>
                    <ellipse cx={60} cy={68} rx={2.8} ry={3.4} fill="#7A2A20" stroke={LINE} strokeWidth={1.5} />
                  </g>
                </>
              )}
            </g>
            <g clipPath={covered ? `url(#${id}-under-hat)` : undefined}>
              {hairFront(a, hair, 2)}
              {/* volume: a soft band of light near the crown (the shine on
                  real hair), deepening toward the ends */}
              {a.hair !== "afro" && hairFront(a, `url(#${id}-hairlight)`, 0)}
              <HairDetail a={a} col={hair} />
            </g>
            <g className="av-gaze">
              <Glasses a={a} />
            </g>
            <Hat a={a} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
