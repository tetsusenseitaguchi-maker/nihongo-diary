import { HAIR_COLORS, SKINS, TOP_COLORS, type AvatarConfig } from "@/lib/avatar";
import { Blob, fluff, LINE } from "@/components/ObieRig";

/**
 * A learner's avatar, drawn in Obie's style: the same warm outline colour and
 * weight, round soft shapes, a little blush. Head and shoulders, facing you.
 *
 * viewBox 0 0 120 120. crop="face" frames the head for small round spots
 * (comments, the feed); "bust" shows the shoulders and the top too.
 * Pure SVG, no script — usable in server and client components alike.
 */

const VIEW = { bust: "0 0 120 120", face: "19 10 82 82" } as const;

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => Math.max(0, Math.min(255, ((n >> s) & 255) + amt));
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, "0")}`;
}

function HairBack({ a, col }: { a: AvatarConfig; col: string }) {
  switch (a.hair) {
    case "bob":
      return <path d="M30 50 Q28 82 38 86 L82 86 Q92 82 90 50 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />;
    case "long":
      return <path d="M30 48 Q24 92 34 104 L86 104 Q96 92 90 48 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />;
    case "ponytail":
      return <path d="M84 40 Q102 46 98 72 Q96 84 88 88 Q92 70 82 52 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />;
    case "bun":
      return <circle cx={60} cy={21} r={9.5} fill={col} stroke={LINE} strokeWidth={2} />;
    default:
      return null;
  }
}

function HairFront({ a, col }: { a: AvatarConfig; col: string }) {
  const dark = shade(col, -22);
  switch (a.hair) {
    case "short":
      return <path d="M32 50 Q30 22 60 22 Q90 22 88 50 Q84 38 72 36 Q66 42 54 40 Q44 38 36 44 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />;
    case "side":
      return (
        <g>
          <path d="M32 52 Q28 22 60 21 Q92 22 88 52 Q86 40 80 36 Q60 46 38 38 Q34 44 32 52 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d="M44 34 Q62 40 78 34" fill="none" stroke={dark} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      );
    case "curly":
      return <Blob parts={fluff(60, 32, 30, 14, 13, 7, 0.2)} fill={col} />;
    case "buzz":
      return <path d="M33 46 Q32 25 60 25 Q88 25 87 46 Q76 34 60 34 Q44 34 33 46 Z" fill={col} opacity={0.85} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />;
    case "bob":
    case "long":
      return <path d="M30 56 Q28 21 60 21 Q92 21 90 56 L86 56 Q84 40 74 34 Q62 42 44 38 Q36 44 34 56 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />;
    case "bun":
    case "ponytail":
      return (
        <g>
          <path d="M32 50 Q30 24 60 24 Q90 24 88 50 Q84 40 74 37 Q66 33 60 37 Q54 33 46 37 Q36 40 32 50 Z" fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d="M60 26 Q58 31 60 36" fill="none" stroke={dark} strokeWidth={1.3} strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

function Top({ a }: { a: AvatarConfig }) {
  const col = TOP_COLORS[a.topColor];
  const dark = shade(col, -26);
  const body = "M12 122 Q14 94 38 87 Q60 82 82 87 Q106 94 108 122 Z";
  return (
    <g>
      {a.top === "hoodie" && <path d="M36 88 Q60 70 84 88 Q60 96 36 88 Z" fill={dark} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />}
      <path d={body} fill={col} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      {a.top === "tee" && <path d="M48 85 Q60 94 72 85" fill="none" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />}
      {a.top === "hoodie" && (
        <g stroke={LINE} strokeWidth={1.4} strokeLinecap="round">
          <path d="M54 92 V104" />
          <path d="M66 92 V104" />
          <circle cx={54} cy={105} r={1.4} fill={LINE} />
          <circle cx={66} cy={105} r={1.4} fill={LINE} />
        </g>
      )}
      {a.top === "shirt" && (
        <g>
          <path d="M48 85 L60 98 L72 85 L66 84 L60 91 L54 84 Z" fill="#FBF6EC" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          <circle cx={60} cy={104} r={1.3} fill={dark} />
          <circle cx={60} cy={112} r={1.3} fill={dark} />
        </g>
      )}
      {a.top === "sweater" && (
        <g>
          <path d="M46 86 Q60 96 74 86" fill="none" stroke={dark} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M30 104 Q34 100 38 104 M82 104 Q86 100 90 104 M50 112 Q54 108 58 112 M62 112 Q66 108 70 112" fill="none" stroke={dark} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function Eyes({ a }: { a: AvatarConfig }) {
  const ink = "#1C110C";
  switch (a.eyes) {
    case "smile":
      return (
        <g fill="none" stroke={ink} strokeWidth={2.2} strokeLinecap="round">
          <path d="M45.5 56 Q50 51.5 54.5 56" />
          <path d="M65.5 56 Q70 51.5 74.5 56" />
        </g>
      );
    case "almond":
      return (
        <g>
          <ellipse cx={50} cy={55} rx={4.2} ry={2.9} fill={ink} />
          <ellipse cx={70} cy={55} rx={4.2} ry={2.9} fill={ink} />
          <circle cx={51.3} cy={54} r={0.9} fill="#fff" opacity={0.85} />
          <circle cx={71.3} cy={54} r={0.9} fill="#fff" opacity={0.85} />
        </g>
      );
    case "lashes":
      return (
        <g>
          <ellipse cx={50} cy={55.5} rx={3.3} ry={3.9} fill={ink} />
          <ellipse cx={70} cy={55.5} rx={3.3} ry={3.9} fill={ink} />
          <circle cx={51.2} cy={54} r={1} fill="#fff" opacity={0.85} />
          <circle cx={71.2} cy={54} r={1} fill="#fff" opacity={0.85} />
          <path d="M46.2 52.6 l-2.2 -1.6 M53.8 52.6 l2.2 -1.6 M66.2 52.6 l-2.2 -1.6 M73.8 52.6 l2.2 -1.6" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx={50} cy={55.5} rx={3.3} ry={3.9} fill={ink} />
          <ellipse cx={70} cy={55.5} rx={3.3} ry={3.9} fill={ink} />
          <circle cx={51.2} cy={54} r={1} fill="#fff" opacity={0.85} />
          <circle cx={71.2} cy={54} r={1} fill="#fff" opacity={0.85} />
        </g>
      );
  }
}

function Brows({ a, col }: { a: AvatarConfig; col: string }) {
  const c = shade(col, -10);
  switch (a.brows) {
    case "straight":
      return (
        <g stroke={c} strokeWidth={2.2} strokeLinecap="round">
          <path d="M45 47.5 H54.5" />
          <path d="M65.5 47.5 H75" />
        </g>
      );
    case "thick":
      return (
        <g stroke={c} strokeWidth={3.4} strokeLinecap="round" fill="none">
          <path d="M45 48.5 Q50 45.5 55 47.5" />
          <path d="M65 47.5 Q70 45.5 75 48.5" />
        </g>
      );
    default:
      return (
        <g stroke={c} strokeWidth={2} strokeLinecap="round" fill="none">
          <path d="M45.5 48.5 Q50 46 54.5 48" />
          <path d="M65.5 48 Q70 46 74.5 48.5" />
        </g>
      );
  }
}

function Mouth({ a }: { a: AvatarConfig }) {
  switch (a.mouth) {
    case "grin":
      return <path d="M53 66 Q60 75 67 66 Z" fill="#7A2A20" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />;
    case "small":
      return <path d="M57 68 Q60 69.6 63 68" fill="none" stroke={LINE} strokeWidth={1.8} strokeLinecap="round" />;
    default:
      return <path d="M54 66.5 Q60 72 66 66.5" fill="none" stroke={LINE} strokeWidth={1.8} strokeLinecap="round" />;
  }
}

function Beard({ a, col }: { a: AvatarConfig; col: string }) {
  switch (a.beard) {
    case "stubble":
      return <path d="M36 62 Q38 80 60 82 Q82 80 84 62 Q78 74 60 75 Q42 74 36 62 Z" fill={col} opacity={0.28} />;
    case "mustache":
      return <path d="M52 64.5 Q56 61 60 63.5 Q64 61 68 64.5 Q64 66.5 60 65.2 Q56 66.5 52 64.5 Z" fill={col} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />;
    case "full":
      return (
        <path
          d="M34 56 Q34 84 60 86 Q86 84 86 56 Q82 70 74 71 Q68 64 60 64 Q52 64 46 71 Q38 70 34 56 Z"
          fill={col}
          stroke={LINE}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      );
    default:
      return null;
  }
}

export function AvatarFigure({
  avatar: a,
  crop = "bust",
  className = "",
}: {
  avatar: AvatarConfig;
  crop?: keyof typeof VIEW;
  className?: string;
}) {
  const skin = SKINS[a.skin];
  const hair = HAIR_COLORS[a.hairColor];
  return (
    <svg aria-hidden focusable="false" viewBox={VIEW[crop]} className={className} preserveAspectRatio="xMidYMid meet">
      <HairBack a={a} col={hair} />
      <Top a={a} />
      {/* Neck, with a soft shadow under the chin. */}
      <path d="M51 74 H69 V90 Q60 94 51 90 Z" fill={skin} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
      <path d="M51 79 Q60 84 69 79 V76 H51 Z" fill={shade(skin, -24)} opacity={0.6} />
      {/* Ears, then the head. */}
      <circle cx={33} cy={57} r={6} fill={skin} stroke={LINE} strokeWidth={2} />
      <circle cx={87} cy={57} r={6} fill={skin} stroke={LINE} strokeWidth={2} />
      <ellipse cx={60} cy={53} rx={27} ry={29} fill={skin} stroke={LINE} strokeWidth={2} />
      <ellipse cx={44} cy={63} rx={4.6} ry={2.8} fill="#F08C7A" opacity={0.45} />
      <ellipse cx={76} cy={63} rx={4.6} ry={2.8} fill="#F08C7A" opacity={0.45} />
      <Beard a={a} col={hair} />
      <Eyes a={a} />
      <Brows a={a} col={hair} />
      <path d="M58.5 61.5 Q60 63 61.5 61.5" fill="none" stroke={shade(skin, -60)} strokeWidth={1.6} strokeLinecap="round" />
      <Mouth a={a} />
      <HairFront a={a} col={hair} />
    </svg>
  );
}
