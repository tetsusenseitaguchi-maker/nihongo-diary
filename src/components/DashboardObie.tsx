import { LivingObie, type Act } from "@/components/LivingObie";
import { ObieRig } from "@/components/ObieRig";
import { obiePoseFor, type ObieMood } from "@/lib/obie-mood";

/**
 * Obie's place on the dashboard, and the one that changes.
 *
 * A server component with no state of its own: the mood is decided on the page
 * from values already computed there, and the pose is picked from the date,
 * so this renders once and the rest is CSS.
 *
 * ── Why it is not the avatar frame ────────────────────────────────────────
 * The frame beside this one is the learner's, not Obie's. It links to
 * /profile-setup, says "change photo" on hover, and shows Obie only when no
 * photo has been set — so putting the daily Obie there would mean tapping him
 * opens a form about your own face, and would hide him entirely from everyone
 * who has uploaded one. Obie needed a slot that is his.
 *
 * ── Drawing and motion ────────────────────────────────────────────────────
 * The same vector Obie as the walk, from one of two angles: facing the learner
 * (ObieFront) or side-on (ObieRig). Each mood has two poses that alternate by
 * day (lib/obie-mood.ts). On arrival he does the pose's one act — a cheer, a
 * head tilt, a paw tap — and then rests like every other pose: breathing,
 * blinking, a slow tail. The acts are in globals.css under "Obie on the
 * dashboard", each with its own reduced-motion rule.
 *
 * aria-hidden because the state is already in words on the same screen — the
 * streak line above, the write CTA below, the weekly goal card further down.
 * Obie repeats it in a picture; he does not carry it alone.
 */
export function DashboardObie({
  mood,
  todayStr,
  cue,
}: {
  mood: ObieMood;
  todayStr: string;
  /** From HomePair: an act to play now (Obie answering the avatar). */
  cue?: { act: Act; n: number };
}) {
  const { angle, act } = obiePoseFor(mood, todayStr);
  // A square box; both drawings keep their paws on its bottom edge.
  const size = "h-20 w-20 shrink-0 sm:h-28 sm:w-28";
  return angle === "front" ? (
    // Alive (gaze, uneven blinks, small things on his own every so often),
    // but taps stay with the link around him.
    <LivingObie className={size} act={act as Act} interactive={false} idle cue={cue} />
  ) : (
    <ObieRig className={`${size} obie-act-${act}`} />
  );
}
