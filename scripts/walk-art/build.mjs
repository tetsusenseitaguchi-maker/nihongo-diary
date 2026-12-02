#!/usr/bin/env node
/**
 * Draws every walk destination as an SVG in the same style as Obie
 * (src/components/ObieRig.tsx).
 *
 *   node scripts/walk-art/build.mjs
 *
 * Writes public/walk/<slug>.svg, which src/lib/walk-art.ts prefers over the
 * .png of the same name. Each file is drawn inside an <img>, so its motion
 * lives in its own <style>, with its own reduced-motion rule.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LANDMARKS } from "./kit.mjs";

const out = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "../../public/walk");
for (const [slug, { draw, css }] of Object.entries(LANDMARKS)) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">` +
    `<style>g,path,ellipse,circle,rect{transform-box:view-box}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
    draw().replace(/\s*\n\s*/g, "") +
    `</svg>\n`;
  writeFileSync(`${out}/${slug}.svg`, svg);
}
console.log(Object.keys(LANDMARKS).length, "written to", out);
