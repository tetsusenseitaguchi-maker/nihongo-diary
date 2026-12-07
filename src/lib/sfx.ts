"use client";

import { haptic } from "@/lib/haptics";

/**
 * Sound effects, synthesised with Web Audio — no files to download.
 *
 * Off unless the learner has turned them on (profile → Sound effects). The
 * choice is per device, in localStorage: a sound that suits a phone on the
 * sofa does not suit a laptop in a library, and keeping it off the profiles
 * table keeps it away from every query that reads plan.
 *
 * ── iOS ────────────────────────────────────────────────────────────────────
 * WebKit starts an AudioContext suspended unless it is created or resumed
 * inside a user gesture, and the walk's arrival starts on its own after a
 * navigation — too late to count as one. So SoundUnlock (in the app layout)
 * calls primeSfx() on every pointerdown while sound is on, and the one context
 * is reused for the life of the page. The app never reloads between screens,
 * so a tap anywhere earlier in the session is enough.
 *
 * The context can also drop to "interrupted" or "suspended" when the app goes
 * to the background or after the shadowing step records. Every play checks the
 * state first and stays silent rather than queueing sound for later.
 *
 * Nothing here throws: a missing or refused AudioContext costs a sound.
 */

const PREF_KEY = "nihongo-diary-sound";

export function isSfxOn(): boolean {
  try {
    return window.localStorage.getItem(PREF_KEY) === "on";
  } catch {
    return false;
  }
}

export function setSfxOn(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(PREF_KEY, "on");
    else window.localStorage.removeItem(PREF_KEY);
  } catch {
    // Private mode or blocked storage: the switch simply does not stick.
  }
}

let ctx: AudioContext | null = null;

/** Create or wake the context. Call only from inside a user gesture. */
export function primeSfx(): void {
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
    }
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
  } catch {
    ctx = null;
  }
}

/** The context if it can make sound right now, otherwise null. */
function live(): AudioContext | null {
  return ctx && ctx.state === "running" ? ctx : null;
}

function envelope(g: GainNode, t: number, peak: number, len: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
}

let stepAlt = false;

// ── Themes ───────────────────────────────────────────────────────────────────
// Three sets, picked in the profile (2026-12-04, chosen by ear by the teacher):
//   paw    — ぽふぽふ: soft, round thuds, like Obie's paw pads. The default.
//   stamp  — はんこ: pencil scratches for steps, a rubber stamp on arrival —
//            the diary and the stamp book, heard.
//   bubble — あわ: little bubbles rising and popping.
// Each theme supplies the same three parts, so every moment (walk, save, pop)
// keeps its timing whatever the learner picks. The old synth beeps are gone.

export type SfxTheme = "paw" | "stamp" | "bubble";
export const SFX_THEMES: SfxTheme[] = ["paw", "stamp", "bubble"];
const THEME_KEY = "nihongo-diary-sound-theme";

export function getSfxTheme(): SfxTheme {
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return v === "stamp" || v === "bubble" ? v : "paw";
  } catch {
    return "paw";
  }
}

export function setSfxTheme(theme: SfxTheme): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Blocked storage: the choice lasts until the page closes.
  }
}

/** A burst of shaped noise — footfalls, pencil, the stamp's thud. */
function noise(c: AudioContext, at: number, len: number, type: BiquadFilterType, freq: number, q: number, peak: number) {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  envelope(g, at, peak, len);
  src.connect(f).connect(g).connect(c.destination);
  src.start(at);
}

function tone(
  c: AudioContext,
  at: number,
  freq: number,
  len: number,
  peak: number,
  type: OscillatorType,
  slideTo?: number,
  attack = 0.008,
) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + len);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + len + 0.05);
}

type Voice = {
  /** One footfall of the walk (alternates a little in pitch). */
  step: (c: AudioContext, at: number) => void;
  /** The footprint landing / a small confirmation. */
  pop: (c: AudioContext, at: number) => void;
  /** Arrived. */
  chime: (c: AudioContext, at: number) => void;
};

const VOICES: Record<SfxTheme, Voice> = {
  paw: {
    step: (c, at) => noise(c, at, 0.07, "lowpass", (stepAlt = !stepAlt) ? 500 : 420, 0.6, 0.3),
    pop: (c, at) => {
      tone(c, at, 320, 0.14, 0.28, "sine", 180, 0.012);
      noise(c, at, 0.04, "lowpass", 600, 0.5, 0.08);
    },
    chime: (c, at) => {
      tone(c, at, 392, 0.16, 0.22, "sine", 300, 0.012);
      tone(c, at + 0.14, 523, 0.2, 0.22, "sine", 400, 0.012);
    },
  },
  stamp: {
    step: (c, at) => noise(c, at, 0.05, "highpass", (stepAlt = !stepAlt) ? 4200 : 3600, 0.8, 0.09),
    pop: (c, at) => {
      noise(c, at, 0.05, "lowpass", 450, 0.8, 0.35);
      tone(c, at, 140, 0.09, 0.25, "sine", 90);
    },
    chime: (c, at) => {
      noise(c, at, 0.05, "lowpass", 450, 0.8, 0.32);
      tone(c, at, 140, 0.09, 0.22, "sine", 90);
      noise(c, at + 0.16, 0.05, "lowpass", 520, 0.8, 0.32);
      tone(c, at + 0.16, 170, 0.1, 0.22, "sine", 110);
    },
  },
  bubble: {
    step: (c, at) => noise(c, at, 0.06, "lowpass", (stepAlt = !stepAlt) ? 900 : 750, 0.7, 0.22),
    pop: (c, at) => tone(c, at, 400, 0.07, 0.22, "sine", 1100, 0.004),
    chime: (c, at) => {
      tone(c, at, 500, 0.07, 0.2, "sine", 1300, 0.004);
      tone(c, at + 0.1, 650, 0.07, 0.18, "sine", 1600, 0.004);
      tone(c, at + 0.2, 800, 0.08, 0.16, "sine", 2000, 0.004);
    },
  },
};

const voice = () => VOICES[getSfxTheme()];
const pat = (c: AudioContext, at: number) => voice().step(c, at);
const pop = (c: AudioContext, at: number) => voice().pop(c, at);
const chime = (c: AudioContext, at: number) => voice().chime(c, at);

/** A one-off pop, for confirming the switch in the profile. */
export function playSfxPreview(): void {
  const c = live();
  if (c) pop(c, c.currentTime);
}

/** Hearing a theme while choosing it: a step, the pop, and the chime. */
export function playThemePreview(theme: SfxTheme): void {
  const c = live();
  if (!c) return;
  const v = VOICES[theme];
  const t = c.currentTime + 0.03;
  v.step(c, t);
  v.step(c, t + 0.16);
  v.pop(c, t + 0.34);
  v.chime(c, t + 0.48);
}

/**
 * The walk's arrival, scheduled on the audio clock so it cannot drift from
 * the animation. Times match globals.css: a footfall every 240ms through the
 * 960ms walk, the footprint stamp at 500ms, the hop at 1100ms.
 *
 * With reduced motion there is no walk to accompany, so only the chime plays:
 * the arrival still happened, and sound is not motion.
 */
export function playWalkArrival({ reducedMotion }: { reducedMotion: boolean }): void {
  if (!isSfxOn()) return;
  const c = live();
  if (!c) return;
  const t = c.currentTime + 0.03;
  if (reducedMotion) {
    chime(c, t);
    return;
  }
  for (const ms of [0, 240, 480, 720]) pat(c, t + ms / 1000);
  pop(c, t + 0.5);
  chime(c, t + 1.12);
}

/**
 * The save celebration (SaveCelebration), on the audio clock like the walk.
 * Times match globals.css (.obie-save): he runs in from 300ms with a footfall
 * every 160ms, the footprint lands at 950ms, the hop at 1000ms.
 *
 * Unlike the walk's arrival this follows a tap on a save button, so on iOS the
 * context has just been woken by SoundUnlock and is running.
 */
export function playSaveCelebration({ reducedMotion }: { reducedMotion: boolean }): void {
  haptic("success");
  if (!isSfxOn()) return;
  const c = live();
  if (!c) return;
  const t = c.currentTime + 0.03;
  if (reducedMotion) {
    chime(c, t + 0.3);
    return;
  }
  for (const ms of [300, 460, 620, 780]) pat(c, t + ms / 1000);
  pop(c, t + 0.95);
  chime(c, t + 1.05);
}

/** One soft pop — a small confirmation (a streak ticking up, a reaction). */
export function playPop(): void {
  if (!isSfxOn()) return;
  const c = live();
  if (c) pop(c, c.currentTime);
}

/**
 * Obie's gift opening: the pop of the lid, and for a rare card the arrival
 * chime after it — twice, a beat apart, for a とくべつ one. In the learner's
 * chosen sound set, and silent when sound is off.
 */
export function playGiftOpen(rarity: "common" | "rare" | "special"): void {
  haptic(rarity === "special" ? "special" : "success");
  const c = live();
  if (!c) return;
  const t = c.currentTime + 0.02;
  pop(c, t);
  if (rarity !== "common") chime(c, t + 0.14);
  if (rarity === "special") chime(c, t + 0.5);
}

/** One soft tick as a counted-up number lands. */
export function playTick(): void {
  const c = live();
  if (c) pat(c, c.currentTime + 0.01);
}
