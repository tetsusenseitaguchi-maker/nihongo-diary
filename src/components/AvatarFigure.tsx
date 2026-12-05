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
const HEIGHT_LEG = { short: 17, mid: 25, tall: 33 } as const;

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
      return <path d="M31 47 Q30 22 60 22 Q90 22 89 47 Q78 33 60 33 Q42 33 31 47 Z" {...s} />;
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
      return <path d="M32 54 Q32 82 60 84 Q88 82 88 54 Q84 68 75 69.5 Q68 62.5 60 62.5 Q52 62.5 45 69.5 Q36 68 32 54 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />;
    default:
      return null;
  }
}

/* ───────────────────────── body ───────────────────────── */

function Arm({ side, a, skin }: { side: "l" | "r"; a: AvatarConfig; skin: string }) {
  const top = TOP_COLORS[a.topColor];
  const d = side === "l" ? -1 : 1;
  // shoulder → elbow → wrist, hanging a little out from the body
  const sx = 60 + 18 * d, sy = 91;
  const ex = 60 + 21.5 * d, ey = 102;
  const hx = 60 + 24.5 * d, hy = 112;
  const sleeve = top;
  const fore = a.top === "tee" ? skin : top;
  return (
    <g className={`av-arm-${side}`} style={pv(sx, sy)}>
      <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={LINE} strokeWidth={11.5} strokeLinecap="round" />
      <g className={`av-fore-${side}`} style={pv(ex, ey)}>
        <path d={`M${ex} ${ey} L${hx} ${hy}`} stroke={LINE} strokeWidth={10.5} strokeLinecap="round" />
        <path d={`M${ex} ${ey} L${hx} ${hy}`} stroke={fore} strokeWidth={7} strokeLinecap="round" />
        {a.top !== "tee" && <path d={`M${hx - 0.4 * d} ${hy - 1.2} l${0.4 * d} 1.6`} stroke={shade(top, -30)} strokeWidth={7.4} opacity={0.5} />}
        <circle cx={hx} cy={hy + 2.6} r={4.6} fill={skin} stroke={LINE} strokeWidth={2} />
      </g>
      <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={sleeve} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
}

function Torso({ a }: { a: AvatarConfig }) {
  const col = TOP_COLORS[a.topColor];
  const dark = shade(col, -30);
  const body = "M38 121 Q37 97 44 91 Q52 85.5 60 85.5 Q68 85.5 76 91 Q83 97 82 121 Q60 124 38 121 Z";
  return (
    <g>
      {a.top === "hoodie" && <path d="M41 92 Q44 78 60 79 Q76 78 79 92 Q60 98 41 92 Z" fill={dark} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />}
      <path d={body} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      {/* the side away from the light */}
      <path d="M72 89 Q82 96 81.5 120.5 Q76 121.5 71 121.8 Q76 104 72 89 Z" fill={dark} opacity={0.35} />
      {a.top === "tee" && <path d="M51.5 86.5 Q60 93 68.5 86.5" fill="none" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />}
      {a.top === "hoodie" && (
        <g>
          <path d="M55 92 V101 M65 92 V101" stroke={LINE} strokeWidth={1.3} strokeLinecap="round" />
          <circle cx={55} cy={102} r={1.3} fill={LINE} />
          <circle cx={65} cy={102} r={1.3} fill={LINE} />
          <path d="M48 120 L50 108 H70 L72 120" fill="none" stroke={dark} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
      )}
      {a.top === "shirt" && (
        <g>
          <path d="M51 86 L60 96 L69 86 L64.5 85.5 L60 90 L55.5 85.5 Z" fill="#FBF6EC" stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M60 96 V121" stroke={dark} strokeWidth={1.2} />
          <circle cx={62} cy={102} r={1.1} fill={dark} />
          <circle cx={62} cy={110} r={1.1} fill={dark} />
          <path d="M66 100 h6" stroke={dark} strokeWidth={1.2} strokeLinecap="round" />
        </g>
      )}
      {a.top === "sweater" && (
        <g>
          <path d="M50 87.5 Q60 96 70 87.5" fill="none" stroke={dark} strokeWidth={4.6} strokeLinecap="round" />
          <path d="M39 116.5 Q60 119.5 81 116.5" fill="none" stroke={dark} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          <path d="M48 103 l3 3 3 -3 3 3 3 -3 3 3 3 -3 3 3 3 -3" fill="none" stroke={dark} strokeWidth={1.3} strokeLinejoin="round" opacity={0.75} />
        </g>
      )}
      {a.top === "jacket" && (
        <g>
          <path d="M53 87 L60 120.5 L67 87 Q60 92 53 87 Z" fill="#FBF6EC" stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M53 87 L50 97 L56 99 Z M67 87 L70 97 L64 99 Z" fill={dark} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
          <circle cx={57} cy={109} r={1.2} fill={dark} />
        </g>
      )}
    </g>
  );
}

function Legs({ a, skin, hipY }: { a: AvatarConfig; skin: string; hipY: number }) {
  const col = BOTTOM_COLORS[a.bottomColor];
  const dark = shade(col, -28);
  const F = 160;
  const leg = (x: number) => <path d={`M${x} ${hipY} V${F}`} stroke={LINE} strokeWidth={10.5} strokeLinecap="round" />;
  const legFill = (x: number, c: string, from: number) => <path d={`M${x} ${from} V${F}`} stroke={c} strokeWidth={7} strokeLinecap="round" />;
  return (
    <g>
      {leg(52)}
      {leg(68)}
      {a.bottom === "pants" ? (
        <>
          {legFill(52, col, hipY)}
          {legFill(68, col, hipY)}
          <path d={`M68 ${hipY + 4} V${F - 2}`} stroke={dark} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
        </>
      ) : (
        <>
          {legFill(52, skin, hipY + 6)}
          {legFill(68, skin, hipY + 6)}
          {a.bottom === "shorts" && (
            <path d={`M43 ${hipY - 4} H77 L78.5 ${hipY + 12} H62 L60 ${hipY + 6} L58 ${hipY + 12} H41.5 Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          )}
          {a.bottom === "skirt" && (
            <path d={`M42 ${hipY - 4} H78 L84 ${hipY + 14} Q60 ${hipY + 18} 36 ${hipY + 14} Z`} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          )}
        </>
      )}
      {/* sneakers */}
      {[52, 68].map((x) => (
        <g key={x}>
          <path d={`M${x - 7.5} 166 Q${x - 8} 158 ${x} 158 Q${x + 8.5} 158 ${x + 8.5} 166 Z`} fill="#F7F3EA" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M${x - 7} 163.4 H${x + 8}`} stroke={shade(col, -10)} strokeWidth={1.4} opacity={0.6} />
        </g>
      ))}
    </g>
  );
}

/* ───────────────────────── figure ───────────────────────── */

export function avatarView(a: AvatarConfig, crop: "full" | "face"): string {
  const ty = 42 - HEIGHT_LEG[a.height];
  return crop === "face" ? `15 ${ty + 8} 90 90` : "0 0 120 170";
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

  return (
    <svg aria-hidden focusable="false" viewBox={avatarView(a, crop)} className={className} preserveAspectRatio="xMidYMax meet" overflow="visible">
      <defs>
        <clipPath id={`${id}-head`}>
          <ellipse cx={60} cy={50} rx={29} ry={28} />
        </clipPath>
      </defs>
      {crop === "full" && <ellipse cx={60} cy={166} rx={26} ry={3.2} fill={LINE} opacity={0.13} />}
      {crop === "full" && <Legs a={a} skin={skin} hipY={118 + ty} />}
      <g transform={`translate(0 ${ty})`}>
        <g className="av-upper" style={pv(60, 121)}>
          <HairBack a={a} col={hair} />
          {/* neck */}
          <path d="M53.5 72 H66.5 V90 Q60 93 53.5 90 Z" fill={skin} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d="M53.5 76 Q60 82 66.5 76 V73 H53.5 Z" fill={skinShadow} opacity={0.55} />
          <Torso a={a} />
          <Arm side="l" a={a} skin={skin} />
          <Arm side="r" a={a} skin={skin} />

          <g className="av-head" style={pv(60, 78)}>
            <circle cx={31.5} cy={55} r={5.6} fill={skin} stroke={LINE} strokeWidth={2} />
            <circle cx={88.5} cy={55} r={5.6} fill={skin} stroke={LINE} strokeWidth={2} />
            <path d="M30.5 53 q1.6 2.2 0 4.2 M89.5 53 q-1.6 2.2 0 4.2" fill="none" stroke={skinShadow} strokeWidth={1.4} strokeLinecap="round" />
            <ellipse cx={60} cy={50} rx={29} ry={28} fill={skin} stroke={LINE} strokeWidth={2} />
            <g clipPath={`url(#${id}-head)`}>
              {/* soft shading on the far side of the face, and the fringe's shadow */}
              <ellipse cx={92} cy={58} rx={14} ry={26} fill={skinShadow} opacity={0.18} />
              <g transform="translate(0 3.4)" opacity={0.55}>
                {hairFront(a, skinShadow, 0)}
              </g>
            </g>
            <g className="av-gaze">
              <ellipse cx={42} cy={62.5} rx={5} ry={3} fill="#F08C7A" opacity={0.42} />
              <ellipse cx={78} cy={62.5} rx={5} ry={3} fill="#F08C7A" opacity={0.42} />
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
              <path d="M58.5 60.5 Q60 62 61.5 60.5" fill="none" stroke={skinShadow} strokeWidth={1.6} strokeLinecap="round" />
              {a.beard !== "full" && (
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
            {hairFront(a, hair, 2)}
            <HairDetail a={a} col={hair} />
          </g>
        </g>
      </g>
    </svg>
  );
}
