"use client";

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

/** A soft footfall: a short burst of filtered noise, alternating pitch. */
function pat(c: AudioContext, at: number) {
  const len = 0.06;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = (stepAlt = !stepAlt) ? 1500 : 1150;
  f.Q.value = 1.4;
  const g = c.createGain();
  envelope(g, at, 0.3, len);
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
) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + len);
  const g = c.createGain();
  envelope(g, at, peak, len);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + len + 0.02);
}

/** The footprint landing. */
function pop(c: AudioContext, at: number) {
  tone(c, at, 560, 0.11, 0.18, "sine", 240);
}

/** Arrived: two rising notes. */
function chime(c: AudioContext, at: number) {
  tone(c, at, 880, 0.22, 0.11, "triangle");
  tone(c, at + 0.12, 1318.5, 0.34, 0.1, "triangle");
  tone(c, at + 0.12, 659, 0.34, 0.045, "sine");
}

/** A one-off pop, for confirming the switch in the profile. */
export function playSfxPreview(): void {
  const c = live();
  if (c) pop(c, c.currentTime);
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
