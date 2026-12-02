// Drawing kit for the walk destinations — the same rules as ObieRig: one warm
// outline round unions of circles, soft highlight ovals, a few curls.
// Shared drawing kit — same rules as ObieRig: one warm outline round unions of
// circles, soft highlight ovals, a few curls. Everything returns SVG strings.
const LINE = "#4E2112";
const FUR_HI = "#C9572F", FUR_DEEP = "#8C2C14";
function fluff(cx, cy, rx, ry, n, r, rot = 0) {
  const out = [[cx, cy, Math.min(rx, ry) - 1, rx - 1, ry - 1]];
  for (let k = 0; k < n; k++) {
    const a = rot + (Math.PI * 2 * k) / n;
    out.push([+(cx + (rx - r * 0.75) * Math.cos(a)).toFixed(1), +(cy + (ry - r * 0.75) * Math.sin(a)).toFixed(1), r]);
  }
  return out;
}
const shape1 = ([x, y, r, ex, ey], fill, w) => ex
  ? `<ellipse cx="${x}" cy="${y}" rx="${ex + w}" ry="${ey + w}" fill="${fill}"/>`
  : `<circle cx="${x}" cy="${y}" r="${r + w}" fill="${fill}"/>`;
const blob = (cs, fill, w = 2, line = LINE) =>
  `<g>${cs.map((c) => shape1(c, line, w)).join("")}${cs.map((c) => shape1(c, fill, 0)).join("")}</g>`;
const curls = (pts, color = FUR_DEEP) =>
  pts.map(([x, y]) => `<path d="M${x} ${y} a2.6 2.6 0 1 1 4.4 .9" fill="none" stroke="${color}" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>`).join("");
const glow = (cx, cy, rx, ry, fill = FUR_HI, op = 0.55) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}"/>`;
const piv = (x, y) => `style="transform-origin:${x}px ${y}px"`;

// ── Landmarks: viewBox 0 0 64 64, drawn at 40px. Outline 1.6 units ≈ 1px. ───
const W = 1.6;
const st = (fill, sw = W) => `fill="${fill}" stroke="${LINE}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
const limb = (d, fill, w = 2.6) => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w + W * 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function deer() {
  const TAN = "#C98A4E", TAN_HI = "#DDA56B", BELLY = "#EED2AE", ANT = "#9A6A3A";
  return `
  <ellipse cx="35" cy="59" rx="17" ry="2.4" fill="${LINE}" opacity=".12"/>
  ${limb("M28 41 L27.5 57", "#B07440", 2.2)}${limb("M45 41 L46 57", "#B07440", 2.2)}
  <g class="d-tail" ${piv(50, 32)}>${blob([[50.5, 31, 2.6], [51.5, 33, 2]], "#F7F1E6", W)}</g>
  ${blob([[36, 36, 0, 14.5, 9], [24.5, 30, 5.6], [22, 25, 5], [20.5, 21, 4.6]], TAN, W)}
  ${glow(38, 31, 9, 3, TAN_HI, .8)}
  ${glow(37, 42, 10, 2.6, BELLY, .9)}
  ${[[32, 32], [37, 30.5], [42, 32], [35, 35], [40, 35.5], [45, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.05" fill="#FFF6E8"/>`).join("")}
  ${limb("M31 42 L31.5 57.5", TAN, 2.2)}${limb("M42 42 L42 57.5", TAN, 2.2)}
  <path d="M30 57 h3.2 M40.4 57 h3.2" stroke="${LINE}" stroke-width="2.6" stroke-linecap="round"/>
  <g class="d-head" ${piv(22, 26)}>
    ${limb("M14 12 L12 5 M12.8 8 L9.5 6.5", ANT, 1.6)}${limb("M18.5 12 L20.5 5 M19.7 8 L23 6.5", ANT, 1.6)}
    <g class="d-ear" ${piv(12, 15)}><ellipse cx="9.5" cy="14.5" rx="4" ry="2" transform="rotate(25 9.5 14.5)" ${st(TAN)}/><ellipse cx="9.7" cy="14.6" rx="2.2" ry=".9" transform="rotate(25 9.7 14.6)" fill="#F0B7A0"/></g>
    <ellipse cx="22" cy="14" rx="4" ry="2" transform="rotate(-25 22 14)" ${st(TAN)}/>
    ${blob([[16.5, 18.5, 6], [11.5, 21, 0, 4.3, 3.3]], TAN, W)}
    ${glow(17, 15.8, 3.4, 1.6, TAN_HI, .9)}
    <ellipse cx="11" cy="22.6" rx="3" ry="1.6" fill="${BELLY}"/>
    <circle cx="8" cy="20.6" r="1.5" fill="#24120C"/>
    <ellipse cx="15.8" cy="17.6" rx="1.3" ry="1.5" fill="#1C110C"/><circle cx="15.4" cy="17.1" r=".4" fill="#fff"/>
  </g>`;
}

function fountain() {
  const STONE = "#EDE3D3", STONE_D = "#D6C8B2", WATER = "#8EC9E8", WATER_HI = "#CDEAF7";
  return `
  <ellipse cx="32" cy="59.5" rx="25" ry="2.4" fill="${LINE}" opacity=".12"/>
  <path d="M8 44 Q9 57 32 57.5 Q55 57 56 44 Z" ${st(STONE_D)}/>
  <path d="M11 47 Q13 54 32 54.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
  <ellipse cx="32" cy="44" rx="24" ry="6" ${st(STONE)}/>
  <ellipse cx="32" cy="44.6" rx="20" ry="4" fill="${WATER}"/>
  <g class="f-ripple" ${piv(32, 45)}><ellipse cx="32" cy="45" rx="9" ry="1.8" fill="none" stroke="${WATER_HI}" stroke-width="1"/></g>
  <path d="M29 45 L29.5 34 h5 L35 45" ${st(STONE)}/>
  <ellipse cx="32" cy="34" rx="5.5" ry="1.8" ${st(STONE)}/>
  <g class="f-jet" ${piv(32, 34)}>
    <path d="M32 33 Q31 22 32 13 Q33 22 32 33 Z" fill="${WATER}" stroke="${WATER}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M32 31 Q31.6 23 32 16" stroke="${WATER_HI}" stroke-width="1" fill="none" stroke-linecap="round"/>
    <path d="M32 14 Q24 12 21 22" fill="none" stroke="${WATER}" stroke-width="2" stroke-linecap="round"/>
    <path d="M32 14 Q40 12 43 22" fill="none" stroke="${WATER}" stroke-width="2" stroke-linecap="round"/>
  </g>
  ${[0, 1, 2].map((i) => `<circle class="f-drop f-drop-l" style="animation-delay:${-i * 0.33}s" cx="21" cy="24" r="1.2" fill="${WATER}"/><circle class="f-drop f-drop-r" style="animation-delay:${-i * 0.33 - 0.16}s" cx="43" cy="24" r="1.2" fill="${WATER}"/>`).join("")}`;
}

function clockTower() {
  const WALL = "#F6F1E7", WALL_D = "#E4DAC8", ROOF = "#C4483B", ROOF_HI = "#DA6A5B", WIN = "#7FA9C4";
  const win = (x, y) => `<rect x="${x}" y="${y}" width="4.2" height="6" rx=".6" ${st(WIN, 1.2)}/><path d="M${x + 2.1} ${y} v6" stroke="${LINE}" stroke-width=".8"/>`;
  return `
  <ellipse cx="32" cy="59.5" rx="23" ry="2.4" fill="${LINE}" opacity=".12"/>
  <rect x="12" y="38" width="40" height="19.5" rx="1" ${st(WALL)}/>
  <rect x="12.8" y="52" width="38.4" height="4.7" fill="${WALL_D}"/>
  ${win(16, 43)}${win(23, 43)}${win(37, 43)}${win(44, 43)}
  <path d="M29.5 57.5 v-8 a2.5 2.5 0 0 1 5 0 v8 Z" ${st("#8C5A3C", 1.2)}/>
  <path d="M9 39 L32 27.5 L55 39 Z" ${st(ROOF)}/>
  <path d="M14 37 L32 28.6" stroke="${ROOF_HI}" stroke-width="1.4" stroke-linecap="round"/>
  <rect x="25" y="15" width="14" height="17" rx="1" ${st(WALL)}/>
  <circle cx="32" cy="22.5" r="5.2" ${st("#FFFDF7")}/>
  <circle cx="32" cy="22.5" r="3.9" fill="none" stroke="${WALL_D}" stroke-width=".7"/>
  <g class="c-hour" ${piv(32, 22.5)}><path d="M32 22.5 L32 19.6" stroke="${LINE}" stroke-width="1.3" stroke-linecap="round"/></g>
  <g class="c-min" ${piv(32, 22.5)}><path d="M32 22.5 L34.7 22.5" stroke="${LINE}" stroke-width="1" stroke-linecap="round"/></g>
  <circle cx="32" cy="22.5" r=".7" fill="${LINE}"/>
  <path d="M23 15.5 L32 5 L41 15.5 Z" ${st(ROOF)}/>
  <path d="M26 14 L32 7" stroke="${ROOF_HI}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M32 5 v-3" stroke="${LINE}" stroke-width="1.2" stroke-linecap="round"/>`;
}


// ── The other ten ───────────────────────────────────────────────────────────
const SHADOW = (cx, rx) => `<ellipse cx="${cx}" cy="59.5" rx="${rx}" ry="2.4" fill="${LINE}" opacity=".12"/>`;

function genkan() {
  const WOOD = "#B9824F", WOOD_D = "#946238", PAPER = "#FBF4E4", ROOF = "#5E6B73", STONE = "#D9D2C5";
  const lattice = (x) => `<rect x="${x}" y="27" width="11" height="25" rx=".8" ${st(PAPER)}/>` +
    [33.5, 40, 46.5].map((y) => `<path d="M${x} ${y} h11" stroke="${WOOD_D}" stroke-width=".9"/>`).join("") +
    `<path d="M${x + 5.5} 27 v25" stroke="${WOOD_D}" stroke-width=".9"/>`;
  return `${SHADOW(32, 25)}
  <rect x="11" y="24" width="42" height="30" rx="1" ${st(WOOD)}/>
  ${lattice(17.5)}${lattice(35.5)}
  <path d="M30.5 39 v4" stroke="${LINE}" stroke-width="1.4" stroke-linecap="round"/><path d="M33.5 39 v4" stroke="${LINE}" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M6 25 L32 14 L58 25 Z" ${st(ROOF)}/>
  <path d="M11 23 L32 15.2" stroke="#8B979E" stroke-width="1.3" stroke-linecap="round"/>
  <rect x="8" y="54" width="48" height="4.5" rx="1.5" ${st(STONE)}/>
  <g class="lamp" ${piv(52, 27)}><path d="M52 25 v2.5" stroke="${LINE}" stroke-width="1"/><rect x="49.4" y="27.5" width="5.2" height="7" rx="2.2" ${st("#FFE7A6", 1.2)}/><ellipse class="glow" cx="52" cy="31" rx="5.5" ry="5.5" fill="#FFD66B" opacity=".25"/></g>`;
}

function denchu() {
  const POLE = "#A9A39A", POLE_HI = "#C8C3BB", BIRD = "#8A6A4E";
  return `${SHADOW(32, 10)}
  <path d="M0 21 Q16 25 32 20 Q48 25 64 21" fill="none" stroke="${LINE}" stroke-width="1" opacity=".7"/>
  <path d="M0 29 Q16 33 32 28 Q48 33 64 29" fill="none" stroke="${LINE}" stroke-width="1" opacity=".7"/>
  <rect x="28.6" y="8" width="6.8" height="51" rx="2" ${st(POLE)}/>
  <path d="M31 11 v45" stroke="${POLE_HI}" stroke-width="1.4" stroke-linecap="round"/>
  <rect x="17" y="18" width="30" height="3.6" rx="1.4" ${st(POLE)}/>
  <rect x="21" y="26" width="22" height="3.2" rx="1.3" ${st(POLE)}/>
  ${[19, 45].map((x) => `<rect x="${x - 1.4}" y="15" width="2.8" height="3.4" rx="1" ${st("#F2EFE9", 1)}/>`).join("")}
  <rect x="26" y="40" width="12" height="6" rx="1" ${st("#F4F1E8", 1.2)}/>
  <path d="M28 43 h8" stroke="#6B7C8C" stroke-width="1" stroke-linecap="round"/>
  <g class="bird" ${piv(51, 22)}>
    <path d="M49 20.5 l-3.2 -1.2 l1.2 3" fill="${BIRD}" stroke="${LINE}" stroke-width="1" stroke-linejoin="round"/>
    ${blob([[51.5, 20, 0, 3.6, 2.8], [54.4, 17.6, 2.3]], BIRD, 1.1)}
    <ellipse cx="51.6" cy="21.3" rx="2.2" ry="1.2" fill="#E8D7C0"/>
    <circle cx="55" cy="17.2" r=".6" fill="#1C110C"/><path d="M56.6 17.9 l1.4 .3 l-1.4 .6" fill="#E3A23B"/>
  </g>`;
}

function koen() {
  const FRAME = "#3E8FD0", FRAME_HI = "#7DB8E6", SEAT = "#E2574C", GRASS = "#9CC97A";
  return `${SHADOW(32, 26)}
  <ellipse cx="32" cy="58" rx="27" ry="3" fill="${GRASS}" opacity=".7"/>
  ${limb("M10 58 L18 10 L26 58", FRAME, 2.4)}${limb("M38 58 L46 10 L54 58", FRAME, 2.4)}
  ${limb("M16 10.5 H48", FRAME, 2.8)}
  <path d="M19 11 H45" stroke="${FRAME_HI}" stroke-width="1" stroke-linecap="round"/>
  <g class="swing" ${piv(32, 11)}>
    <path d="M26 11.5 V44 M38 11.5 V44" stroke="#C9A24A" stroke-width="1.2" stroke-dasharray="1.6 1"/>
    <rect x="24" y="43.5" width="16" height="3.6" rx="1.6" ${st(SEAT)}/>
  </g>`;
}

function torii() {
  const RED = "#D6493A", RED_HI = "#EA7363", BLACK = "#3B2A26";
  return `${SHADOW(32, 26)}
  <path d="M8 56 h48" stroke="#CFC6B6" stroke-width="3" stroke-linecap="round"/>
  <rect x="15" y="17" width="6.4" height="40" rx="1.2" ${st(RED)}/>
  <rect x="42.6" y="17" width="6.4" height="40" rx="1.2" ${st(RED)}/>
  <path d="M17 20 v34 M44.6 20 v34" stroke="${RED_HI}" stroke-width="1.2" stroke-linecap="round"/>
  <rect x="14" y="53" width="8.4" height="4.5" rx="1" ${st(BLACK)}/><rect x="41.6" y="53" width="8.4" height="4.5" rx="1" ${st(BLACK)}/>
  <rect x="10" y="22" width="44" height="4.4" rx="1" ${st(RED)}/>
  <rect x="29" y="15" width="6" height="7.4" rx=".8" ${st("#F3E7C8", 1.2)}/>
  <path d="M4 12 Q32 16 60 12 L59 8 Q32 11.5 5 8 Z" ${st(BLACK)}/>
  <path d="M6 15.5 Q32 19.5 58 15.5 L58 12.5 Q32 16.5 6 12.5 Z" ${st(RED)}/>
  <g class="snow"><path d="M8 8.4 Q32 11.8 56 8.4" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".85"/></g>`;
}

function sheep() {
  const WOOL = "#FBF5E8", WOOL_SH = "#EADFCB", FACE = "#4A3C35";
  return `${SHADOW(34, 18)}
  ${limb("M27 46 v10", FACE, 2.3)}${limb("M42 46 v10", FACE, 2.3)}
  <g class="s-body" ${piv(34, 56)}>
    ${blob(fluff(35, 38, 17, 11.5, 13, 4.6, 0.2), WOOL, W)}
    ${glow(34, 32, 10, 3.6, "#fff", .9)}
    ${curls([[28, 38], [36, 42], [42, 36]], WOOL_SH).replace(/opacity=".45"/g, 'opacity=".9"')}
  </g>
  ${limb("M30 47 v10", FACE, 2.3)}${limb("M45 47 v10", FACE, 2.3)}
  <g class="s-head" ${piv(20, 36)}>
    <g class="s-ear" ${piv(20, 30)}><ellipse cx="22.5" cy="29.5" rx="4" ry="1.8" transform="rotate(-20 22.5 29.5)" ${st(FACE)}/></g>
    ${blob([[16.5, 34, 0, 5.4, 6.6]], FACE, W)}
    ${blob(fluff(18, 27.5, 6, 3.6, 6, 2.4), WOOL, W)}
    <ellipse cx="11.6" cy="32" rx="3.8" ry="1.7" transform="rotate(15 11.6 32)" ${st(FACE)}/>
    <ellipse cx="14.6" cy="33" rx="1.3" ry="1.4" fill="#fff"/><circle cx="14.4" cy="33.2" r=".7" fill="#1C110C"/>
    <path class="s-chew" d="M13.5 39 q2 1.2 4 0" fill="none" stroke="#2A201B" stroke-width="1" stroke-linecap="round" ${piv(15.5, 39)}/>
  </g>`;
}

function lake() {
  const WATER = "#7FBDE0", WATER_D = "#5FA3CC", MT = "#7FA88E", MT_D = "#5E8C72", BOAT = "#B5784A", BOAT_D = "#8E5833";
  return `
  <path d="M2 44 L18 22 L28 34 L38 18 L62 44 Z" ${st(MT)}/>
  <path d="M38 18 L44 26 L41 27 L38 24 L35 28 L32 26 Z" fill="#fff" opacity=".9"/>
  <path d="M18 22 L28 34 L24 36 Z" fill="${MT_D}" opacity=".6"/>
  <path d="M1 44 H63 Q63 58 54 58.5 H10 Q1 58 1 44 Z" ${st(WATER)}/>
  <path d="M8 49 h12 M30 53 h10 M46 48.5 h9" stroke="#CDEAF7" stroke-width="1.2" stroke-linecap="round" class="ripples"/>
  <g class="boat" ${piv(34, 50)}>
    <path d="M18 44 Q20 51 27 51 H41 Q48 51 50 44 Z" ${st(BOAT)}/>
    <path d="M21 46.5 H47" stroke="${BOAT_D}" stroke-width="1"/>
    <path d="M30 44 L39 44 L36 32 Z" ${st("#FBF4E4", 1.3)}/>
    <path d="M36 32 V44" stroke="${LINE}" stroke-width="1.2"/>
  </g>
  <path d="M4 52 q4 -1.4 8 0 t8 0" fill="none" stroke="${WATER_D}" stroke-width="1" stroke-linecap="round" opacity=".7"/>`;
}

function hakodate() {
  const SKY = "#2E3D66", SKY_HI = "#41538A", HILL = "#1F2A47", SEA = "#24335A";
  const lights = [[12, 46], [16, 43], [20, 47], [24, 44], [27, 48], [31, 45], [35, 47.5], [38, 43.5], [42, 46], [46, 44.5], [49, 47.5], [53, 45], [22, 50], [33, 51], [44, 50], [29, 41.5], [40, 40.5]];
  return `
  <rect x="3" y="6" width="58" height="53" rx="10" ${st(SKY)}/>
  <path d="M6 20 Q32 12 58 20" stroke="${SKY_HI}" stroke-width="6" fill="none" opacity=".45" stroke-linecap="round"/>
  <circle cx="47" cy="17" r="4" fill="#FFF3C4"/><circle cx="48.6" cy="15.8" r="3.3" fill="${SKY}"/>
  ${[[14, 14], [24, 11], [34, 16], [56, 26]].map(([x, y], i) => `<circle class="star" style="animation-delay:${i * -0.9}s" cx="${x}" cy="${y}" r=".8" fill="#fff"/>`).join("")}
  <path d="M3.8 38 Q16 26 26 33 Q34 36 44 34 Q54 32 60.2 38 V49 H3.8 Z" fill="${HILL}"/>
  <path d="M4 49 H60 V50 Q60 58.2 51 58.2 H13 Q4 58.2 4 50 Z" fill="${SEA}"/>
  <path d="M22 43 Q32 36.5 42 43 Q32 49 22 43 Z" fill="${HILL}"/>
  ${lights.map(([x, y], i) => `<circle class="light" style="animation-delay:${(i * -0.37).toFixed(2)}s" cx="${x}" cy="${y}" r="${i % 3 ? 0.9 : 1.15}" fill="${i % 4 ? "#FFD66B" : "#FFF3C4"}"/>`).join("")}
  <path d="M10 54 h6 M24 55.5 h8 M40 54 h7" stroke="#FFD66B" stroke-width=".9" stroke-linecap="round" opacity=".45"/>`;
}

function fuji() {
  const MT = "#4C7FC2", MT_D = "#3A67A6", SNOW = "#FBFCFF", SNOW_SH = "#D9E5F4";
  return `${SHADOW(32, 28)}
  <path d="M3 56 L25 15 Q32 11 39 15 L61 56 Z" ${st(MT)}/>
  <path d="M32 13 L39 15 L61 56 L44 56 Z" fill="${MT_D}" opacity=".55"/>
  <path d="M19.5 25.5 L25 15 Q32 11 39 15 L44.5 25.5 L40 23.5 L37 27.5 L33 23 L29 27.5 L25.5 23.5 Z" ${st(SNOW)}/>
  <path d="M33 23 L37 27.5 L40 23.5 L44.5 25.5 L39 15 Q36 13.6 34 13.4 Z" fill="${SNOW_SH}"/>
  <path d="M4 56 H60" stroke="${LINE}" stroke-width="${W}" stroke-linecap="round"/>
  <g class="cloud">${blob([[46, 34, 4.2], [51, 32, 5], [56, 34.5, 3.8], [51, 36, 0, 7, 2.6]], "#fff", 1.3)}</g>`;
}

function senbontorii() {
  const RED = "#D6493A", RED_HI = "#EA7363", BLACK = "#3B2A26";
  const gate = (s, op) => {
    const w = 44 * s, x = 32 - w / 2, top = 58 - 46 * s, h = 46 * s;
    const p = 5 * s, lx = x + w * 0.16, rx = x + w * 0.84 - p;
    return `<g opacity="${op}">
      <rect x="${lx}" y="${top + h * 0.16}" width="${p}" height="${h * 0.84}" rx=".8" ${st(RED, W * Math.max(s, .6))}/>
      <rect x="${rx}" y="${top + h * 0.16}" width="${p}" height="${h * 0.84}" rx=".8" ${st(RED, W * Math.max(s, .6))}/>
      <rect x="${x + w * 0.08}" y="${top + h * 0.22}" width="${w * 0.84}" height="${3.4 * s}" rx=".6" ${st(RED, W * Math.max(s, .6))}/>
      <path d="M${x} ${top + h * 0.06} Q32 ${top + h * 0.12} ${x + w} ${top + h * 0.06} L${x + w - 1} ${top} Q32 ${top + h * 0.05} ${x + 1} ${top} Z" ${st(BLACK, W * Math.max(s, .6))}/>
      <path d="M${lx + p * 0.35} ${top + h * 0.3} v${h * 0.6}" stroke="${RED_HI}" stroke-width="${s}" stroke-linecap="round"/></g>`;
  };
  return `${SHADOW(32, 24)}
  <path d="M27 58 L30.5 26 h3 L37 58 Z" fill="#D9CDB8" opacity=".8"/>
  ${gate(0.36, .7)}${gate(0.5, .8)}${gate(0.7, .9)}${gate(1, 1)}
  <g class="lantern" ${piv(52, 30)}><path d="M52 27 v2" stroke="${LINE}" stroke-width="1"/><rect x="49.4" y="29" width="5.2" height="7.4" rx="2.4" ${st("#FFE7A6", 1.2)}/><ellipse class="glow" cx="52" cy="32.7" rx="5.5" ry="5.5" fill="#FFD66B" opacity=".25"/></g>`;
}

function okinawa() {
  const TRUNK = "#A9733F", TRUNK_D = "#8A5A2E", LEAF = "#3FA35B", LEAF_HI = "#6CC07F", SAND = "#F2DDAF", SEA = "#3FB6C9";
  const leaf = (rot) => `<path d="M0 0 Q8 -8.5 20 -2.5 Q10 1 0 0 Z" transform="rotate(${rot})" ${st(LEAF, 1.3)}/><path d="M1.5 -.8 Q9 -4.4 17.5 -2.2" transform="rotate(${rot})" stroke="${LEAF_HI}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  return `
  <path d="M1 50 H63 Q63 58.5 55 58.5 H9 Q1 58.5 1 50 Z" ${st(SEA)}/>
  <path class="wave" d="M4 53 q3 -1.6 6 0 t6 0 t6 0" fill="none" stroke="#BDEFF5" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M10 52 Q26 42 46 52 Z" ${st(SAND)}/>
  <path d="M28 48 Q26 34 31 20" fill="none" stroke="${LINE}" stroke-width="${4.6 + W * 2}" stroke-linecap="round"/>
  <path d="M28 48 Q26 34 31 20" fill="none" stroke="${TRUNK}" stroke-width="4.6" stroke-linecap="round"/>
  ${[44, 38, 32, 26].map((y) => `<path d="M${25.6 + (48 - y) * 0.09} ${y} h4.4" stroke="${TRUNK_D}" stroke-width=".9" stroke-linecap="round"/>`).join("")}
  <g class="palm" ${piv(31, 20)}><g transform="translate(31 20)">
    ${leaf(195)}${leaf(155)}${leaf(232)}${leaf(-90)}${leaf(-18)}${leaf(22)}${leaf(-52)}
    <circle cx="-1.6" cy="2.4" r="2" ${st("#8A5A2E", 1.1)}/><circle cx="1.8" cy="2.6" r="2" ${st("#8A5A2E", 1.1)}/>
  </g></g>
  <circle cx="51" cy="13" r="5" fill="#FFD66B" opacity=".9"/>`;
}

const LANDMARKS = {
  genkan: { draw: genkan, css: `.glow{animation:g 3.2s ease-in-out infinite}@keyframes g{50%{opacity:.08}}` },
  denchu: { draw: denchu, css: `.bird{animation:b 4.2s ease-in-out infinite}@keyframes b{0%,70%,100%{transform:none}74%{transform:translateY(-1.6px) rotate(-6deg)}78%{transform:none}82%{transform:translateY(-1.2px) rotate(-4deg)}86%{transform:none}}` },
  koen: { draw: koen, css: `.swing{animation:s 3s ease-in-out infinite}@keyframes s{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}` },
  odoripark: { draw: fountain, css: `.f-jet{animation:j 1.6s ease-in-out infinite}.f-ripple{animation:r 2.4s ease-out infinite}.f-drop{animation:d 1s ease-in infinite}.f-drop-r{animation-name:dr}@keyframes j{50%{transform:scaleY(.94)}}@keyframes r{0%{transform:scale(.4);opacity:.9}100%{transform:scale(1.6);opacity:0}}@keyframes d{0%{transform:none;opacity:1}100%{transform:translate(-2px,18px);opacity:0}}@keyframes dr{0%{transform:none;opacity:1}100%{transform:translate(2px,18px);opacity:0}}` },
  tokeidai: { draw: clockTower, css: `.c-min{animation:t 60s linear infinite}.c-hour{animation:t 720s linear infinite}@keyframes t{to{transform:rotate(360deg)}}` },
  torii: { draw: torii, css: `` },
  hitsujigaoka: { draw: sheep, css: `.s-head{animation:h 5s ease-in-out infinite}.s-ear{animation:e 4.4s ease-in-out infinite}.s-chew{animation:c .5s ease-in-out infinite}.s-body{animation:br 3.6s ease-in-out infinite}@keyframes h{0%,55%,100%{transform:none}65%,80%{transform:rotate(-6deg)}}@keyframes e{0%,86%,100%{transform:none}90%{transform:rotate(-16deg)}94%{transform:rotate(4deg)}}@keyframes c{50%{transform:scaleX(.7)}}@keyframes br{50%{transform:scale(1.015,1.025)}}` },
  shikotsuko: { draw: lake, css: `.boat{animation:bt 3.4s ease-in-out infinite}.ripples{animation:rp 2.6s ease-in-out infinite}@keyframes bt{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(1.2px) rotate(2deg)}}@keyframes rp{50%{transform:translateX(1.5px);opacity:.6}}` },
  hakodate: { draw: hakodate, css: `.light{animation:l 2.2s ease-in-out infinite}.star{animation:st 3.6s ease-in-out infinite}@keyframes l{50%{opacity:.45}}@keyframes st{50%{opacity:.2}}` },
  fuji: { draw: fuji, css: `.cloud{animation:cl 9s ease-in-out infinite}@keyframes cl{0%,100%{transform:translateX(0)}50%{transform:translateX(-5px)}}` },
  senbontorii: { draw: senbontorii, css: `.glow{animation:g 3.2s ease-in-out infinite}@keyframes g{50%{opacity:.08}}` },
  nara: { draw: deer, css: `.d-ear{animation:f 5.5s ease-in-out infinite}.d-tail{animation:ft 4.3s ease-in-out infinite}.d-head{animation:n 6.5s ease-in-out infinite}@keyframes f{0%,88%,100%{transform:none}91%{transform:rotate(-18deg)}94%{transform:rotate(6deg)}97%{transform:none}}@keyframes ft{0%,90%,100%{transform:none}93%{transform:rotate(-20deg)}96%{transform:rotate(14deg)}}@keyframes n{0%,60%,100%{transform:none}70%,82%{transform:rotate(-7deg)}}` },
  okinawa: { draw: okinawa, css: `.palm{animation:p 4s ease-in-out infinite}.wave{animation:w 2.8s ease-in-out infinite}@keyframes p{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes w{50%{transform:translateX(3px)}}` },
};
export { LANDMARKS };
