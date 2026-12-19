/**
 * The streak flame grows up (2026-12-19): every full week of the streak it
 * takes a new colour and a bigger shape — like a fire being fed. Display only:
 * it reads the streak number (lib/streak.ts) and never changes it.
 *
 *   days   stage
 *   1–6    0  first flame   orange, one tongue
 *   7      1  campfire      red-orange, a little tongue at the side
 *   14     2  gold          golden, two side tongues
 *   21     3  sakura        pink
 *   28     4  blue          the hot blue flame
 *   35     5  violet
 *   42     6  jade
 *   49     7  platinum      near-white
 *   100    8  rainbow
 */
export type FlameStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type FlamePalette = {
  /** outer tongue, top → bottom */
  outer: [string, string, string];
  /** middle tongue, top → bottom */
  mid: [string, string];
  /** white-hot core, centre → edge */
  core: [string, string];
  line: string;
  /** the glow behind it */
  glow: string;
  /** sparks */
  spark: [string, string];
  /** a chip/badge behind the number: light, a little stronger, ink */
  chip: [string, string, string];
};

export const FLAME_STAGES: FlamePalette[] = [
  { outer: ["#FFB547", "#F2722F", "#C83D22"], mid: ["#FFE07A", "#FFA43A"], core: ["#FFFFFF", "#FFD35A"], line: "#7A2A12", glow: "rgba(242,114,47,0.55)", spark: ["#F4B23E", "#E8743B"], chip: ["#fff3e6", "#ffd9b3", "#9a3f12"] },
  { outer: ["#FF9D3C", "#EE5A24", "#B3281A"], mid: ["#FFD166", "#FF7F3A"], core: ["#FFFFFF", "#FFC94D"], line: "#6A1E10", glow: "rgba(238,90,36,0.6)", spark: ["#FFC15A", "#EE5A24"], chip: ["#ffece2", "#ffc2a3", "#8f2410"] },
  { outer: ["#FFE680", "#F7B731", "#D48A06"], mid: ["#FFF6BF", "#FFD54F"], core: ["#FFFFFF", "#FFF1A0"], line: "#6B4A0A", glow: "rgba(247,183,49,0.65)", spark: ["#FFF1A0", "#F7B731"], chip: ["#fff8dc", "#ffe7a0", "#8a5b04"] },
  { outer: ["#FFB0CF", "#F0568F", "#BE2466"], mid: ["#FFE0EC", "#FF8DB8"], core: ["#FFFFFF", "#FFD1E3"], line: "#5E1236", glow: "rgba(240,86,143,0.6)", spark: ["#FFD1E3", "#F0568F"], chip: ["#ffeef5", "#ffc9de", "#8f1d4d"] },
  { outer: ["#9EDCFF", "#3D9BF0", "#1D57C2"], mid: ["#DDF4FF", "#7CC8FF"], core: ["#FFFFFF", "#CFEFFF"], line: "#0F2F6B", glow: "rgba(61,155,240,0.6)", spark: ["#CFEFFF", "#3D9BF0"], chip: ["#ebf6ff", "#bfe2ff", "#164a96"] },
  { outer: ["#DDB4FF", "#9B5CF0", "#6528BD"], mid: ["#F1E2FF", "#BE94FF"], core: ["#FFFFFF", "#E8D6FF"], line: "#2E1257", glow: "rgba(155,92,240,0.6)", spark: ["#E8D6FF", "#9B5CF0"], chip: ["#f4ecff", "#dcc6ff", "#4f1f99"] },
  { outer: ["#AEF2CB", "#2FC27A", "#14834F"], mid: ["#E1FCEC", "#7BE3AA"], core: ["#FFFFFF", "#CFF8E0"], line: "#0B3D27", glow: "rgba(47,194,122,0.55)", spark: ["#CFF8E0", "#2FC27A"], chip: ["#e9fbf1", "#bdf0d3", "#0f5e38"] },
  { outer: ["#FFFFFF", "#CFE4FF", "#8FA8D4"], mid: ["#FFFFFF", "#EAF3FF"], core: ["#FFFFFF", "#FFFFFF"], line: "#2D3E5C", glow: "rgba(190,215,255,0.8)", spark: ["#FFFFFF", "#BFD6FF"], chip: ["#f4f8ff", "#dbe7fa", "#2d3e5c"] },
  { outer: ["#FF6B8B", "#FFB547", "#5BC8F5"], mid: ["#FFF3A0", "#A6F0C2"], core: ["#FFFFFF", "#FFF6D6"], line: "#3A1E4F", glow: "rgba(255,170,120,0.65)", spark: ["#FFE27A", "#8FD8FF"], chip: ["#fff2f6", "#e8dcff", "#5a2a7a"] },
];

export function flameStage(days: number): FlameStage {
  if (days >= 100) return 8;
  return Math.max(0, Math.min(7, Math.floor(days / 7))) as FlameStage;
}

/** The streak at which the next flame comes, or null at the last one. */
export function nextFlameAt(days: number): number | null {
  const s = flameStage(days);
  if (s >= 8) return null;
  if (s === 7) return 100;
  return (s + 1) * 7;
}
