/**
 * Which Obie the dashboard shows today.
 *
 * Every input is already on the page — stats.today, stats.currentStreak,
 * daysThisWeek and weeklyTarget are all computed before this is called — so
 * this adds no query and reads nothing new. In particular it does not compute
 * a streak: currentStreak arrives as a number and is only compared against.
 * There are three streak implementations in this codebase and none of them is
 * touched here.
 */

export type ObieMood = "goalMet" | "wroteStreak" | "wrote" | "ready" | "waiting";

/** A streak long enough that keeping it going is the day's real story. */
const STREAK_ROLLING = 7;

/**
 * Ordered, and the order is the argument.
 *
 * `goalMet` outranks having written today because it is the rarer and larger
 * thing: the week's promise kept, not the day's. `wroteStreak` outranks a
 * plain `wrote` for the same reason one rung down.
 *
 * ⚠️ There is deliberately no "you have not written in days" mood. Showing a
 * sleeping or downcast Obie to someone who has just come back after a gap
 * reads as a reproach rather than a welcome, and the learner who has been away
 * is the last one to greet that way. A gap simply falls through to `waiting`,
 * which is the same calm thing a Tuesday morning gets. Obie waits; he does not
 * keep score.
 *
 * ⚠️ A live streak with nothing written yet is `ready`, not `wroteStreak`. The
 * streak is yesterday's news until today has an entry, so this is the state
 * that gets Obie putting his shoes on rather than already running.
 */
export function obieMood(s: {
  wroteToday: boolean;
  currentStreak: number;
  daysThisWeek: number;
  /** null when the learner has never set a weekly goal. */
  weeklyTarget: number | null;
}): ObieMood {
  if (s.weeklyTarget !== null && s.daysThisWeek >= s.weeklyTarget) return "goalMet";
  if (s.wroteToday && s.currentStreak >= STREAK_ROLLING) return "wroteStreak";
  if (s.wroteToday) return "wrote";
  if (s.currentStreak >= 1) return "ready";
  return "waiting";
}

/**
 * How Obie appears for each mood: which angle he is drawn from and what he
 * does when the dashboard opens. Two per mood, alternating by day, because the
 * same pose three days running is wallpaper.
 *
 * Every pose is drawn with the walk's rig (ObieRig side-on, ObieFront facing
 * the learner), so the dashboard and the walk are one dog. The act is a
 * one-shot on arrival; afterwards every pose rests the same way — a breath, a
 * blink, a slow tail. See "Obie on the dashboard" in globals.css.
 *
 * ⚠️ No pose for "you have not written in days" — see obieMood above. And the
 * acts stay small: this screen is opened every day.
 */
export type ObieAngle = "front" | "side";
export type ObieAct = "cheer" | "hop" | "trot" | "wag" | "tilt" | "tap" | "perk" | "rest";
export interface ObiePose {
  angle: ObieAngle;
  act: ObieAct;
}

const POSES: Record<ObieMood, readonly ObiePose[]> = {
  goalMet: [{ angle: "front", act: "cheer" }, { angle: "side", act: "hop" }],
  wroteStreak: [{ angle: "side", act: "trot" }, { angle: "front", act: "wag" }],
  wrote: [{ angle: "front", act: "tilt" }, { angle: "side", act: "wag" }],
  ready: [{ angle: "side", act: "tap" }, { angle: "front", act: "perk" }],
  waiting: [{ angle: "front", act: "rest" }, { angle: "side", act: "rest" }],
};

/**
 * Stable within a day, different the next.
 *
 * Keyed off todayStr, which the page has already resolved in the learner's own
 * timezone, so the pose turns over when their day does rather than at UTC
 * midnight. Deterministic on purpose: no Math.random and no Date.now, so the
 * dashboard renders the same Obie on a reload, and — since this runs in a
 * server component — there is no second value on the client to disagree with.
 */
export function obiePoseFor(mood: ObieMood, todayStr: string): ObiePose {
  const pool = POSES[mood];
  const day = Math.floor(Date.parse(`${todayStr}T00:00:00Z`) / 86_400_000);
  // Number.isFinite guards a malformed date rather than indexing with NaN.
  const i = Number.isFinite(day) ? ((day % pool.length) + pool.length) % pool.length : 0;
  return pool[i];
}
