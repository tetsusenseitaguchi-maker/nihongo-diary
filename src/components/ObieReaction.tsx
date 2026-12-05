"use client";

import { useMemo } from "react";
import { Furigana } from "@/components/Furigana";
import { LivingObie } from "@/components/LivingObie";
import { obieReaction, type ObieScene } from "@/lib/obie-react";

/**
 * Obie's answer to what the diary is about — shown once, right after a save,
 * following the run-in of SaveCelebration.
 *
 * Two independent parts, either or both:
 *  - the item: Obie sitting at the top right (where the run-in ends), with
 *    the thing he noticed bobbing above his head and a short line beside him;
 *  - the scene: snow, rain, petals, leaves or fireworks drifting across the
 *    screen for a few seconds.
 *
 * Like SaveCelebration it is a one-shot that ends at opacity 0: mount it when
 * the save lands, key it on the saved id to run it again. Decorative, so
 * aria-hidden and pointer-events-none. Under reduced motion the item still
 * appears and fades (see .obie-react in globals.css); the scene is not drawn.
 */
export function ObieReaction({ text }: { text: string }) {
  const { item, scene } = useMemo(() => obieReaction(text), [text]);
  if (!item && !scene) return null;
  return (
    <>
      {scene && <Scene scene={scene} />}
      {item && (
        <div
          aria-hidden
          className="obie-react pointer-events-none fixed right-3 z-10 flex items-start gap-1 lg:right-7"
          style={{ top: "calc(env(safe-area-inset-top) + 5rem)" }}
        >
          <p className="obie-react-bubble mt-6 max-w-[13rem] rounded-2xl rounded-tr-sm border border-line bg-paper px-3 py-2 font-jp text-sm leading-relaxed text-ink shadow-lift">
            <Furigana text={item.line} />
          </p>
          <div className="relative w-24 shrink-0">
            <span className="obie-react-item absolute -top-3 left-1/2 z-10 -translate-x-1/2 text-3xl leading-none">
              {item.emoji}
            </span>
            <LivingObie className="mt-5 block h-24 w-24" act="wag" interactive={false} />
          </div>
        </div>
      )}
    </>
  );
}

const SCENE_GLYPH: Record<ObieScene, string[]> = {
  snow: ["❄", "•", "❄", "•"],
  rain: ["│"],
  sakura: ["🌸", "🌸", "•"],
  leaves: ["🍁", "🍂"],
  fireworks: [],
};

/** Deterministic spread, so server and client agree and nothing jumps. */
function spread(i: number, n: number, seed: number) {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  // Rounded: the long float tail can differ between server and browser,
  // which shows up as a hydration mismatch in the style attribute.
  return Math.round((x - Math.floor(x)) * n * 100) / 100;
}

const BURST_COLOURS = ["#e3704c", "#f2b84b", "#e98fae", "#7fb7a4", "#f2b84b", "#e3704c", "#b9a3e3"];

/** Fireworks are drawn, not emoji: a ring of sparks that flies outward. */
function Fireworks() {
  return (
    <div aria-hidden className="obie-scene obie-scene-fireworks pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {Array.from({ length: 7 }, (_, i) => (
        <span
          key={i}
          className="obie-burst"
          style={{
            left: `${10 + spread(i, 80, 11)}%`,
            top: `${12 + spread(i, 40, 12)}%`,
            animationDelay: `${Math.round((0.4 + i * 0.42 + spread(i, 0.3, 13)) * 100) / 100}s`,
            ["--burst" as string]: `${56 + spread(i, 50, 14)}px`,
            color: BURST_COLOURS[i % BURST_COLOURS.length],
          }}
        >
          {Array.from({ length: 16 }, (_, k) => (
            <i key={k} style={{ ["--a" as string]: `${k * 22.5}deg` }} />
          ))}
        </span>
      ))}
    </div>
  );
}

function Scene({ scene }: { scene: ObieScene }) {
  if (scene === "fireworks") return <Fireworks />;
  const glyphs = SCENE_GLYPH[scene];
  const rain = scene === "rain";
  const count = rain ? 40 : 22;
  return (
    <div aria-hidden className={`obie-scene obie-scene-${scene} pointer-events-none fixed inset-0 z-10 overflow-hidden`}>
      {Array.from({ length: count }, (_, i) => {
        const left = spread(i, 100, 1);
        const delay = spread(i, 2.2, 2) + 0.4;
        const dur = rain ? 0.7 + spread(i, 0.5, 3) : 3.2 + spread(i, 2.2, 3);
        const size = rain ? 14 + spread(i, 10, 4) : 12 + spread(i, 14, 4);
        return (
          <span
            key={i}
            className="obie-scene-bit"
            style={{
              left: `${left}%`,
              fontSize: `${size}px`,
              animationDelay: `${delay}s`,
              animationDuration: `${dur}s`,
              ["--drift" as string]: `${spread(i, 60, 6) - 30}px`,
              ["--spin" as string]: `${spread(i, 540, 7) - 270}deg`,
            }}
          >
            {glyphs[i % glyphs.length]}
          </span>
        );
      })}
    </div>
  );
}
