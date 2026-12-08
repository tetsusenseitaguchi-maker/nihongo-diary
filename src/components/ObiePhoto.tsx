import { ObieFront } from "@/components/ObieFront";
import { AvatarFigure } from "@/components/AvatarFigure";
import { parseAvatar } from "@/lib/avatar";

/**
 * A round Obie face, at 28-56px, in a dozen places across the app.
 *
 * Drawn, not a photo: the head of ObieFront — the same vector Obie as the
 * dashboard and the walk — cropped to a circle. It blinks every few seconds
 * and an ear twitches now and then (globals.css, "Obie on the dashboard"),
 * which stops under reduced motion.
 *
 * It is a FACE and not the whole dog on purpose: an avatar is read by the
 * face, and a whole dog in a 44px circle puts the head at about 16px.
 *
 * `src` is still accepted for a caller that wants a specific picture; none
 * does today.
 */
export function ObiePhoto({
  size = 48,
  src,
  className = "",
}: {
  size?: number;
  src?: string;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label="Obie"
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-sage ${className}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={size} height={size} className="h-full w-full object-cover" />
      ) : (
        <ObieFront crop="face" className="h-full w-full" />
      )}
    </span>
  );
}

/** Initials avatar used for learners in feed / community lists. */
export function Avatar({
  initials,
  avatar,
  size = 40,
  className = "",
}: {
  initials: string;
  /** profiles.avatar, raw. When it holds an avatar, that is drawn instead of the initials. */
  avatar?: unknown;
  size?: number;
  className?: string;
}) {
  const fig = parseAvatar(avatar);
  if (fig) {
    return (
      <span
        className={`inline-grid shrink-0 overflow-hidden rounded-full bg-mint align-middle ${className}`}
        style={{ width: size, height: size }}
      >
        <AvatarFigure avatar={fig} crop="face" className="h-full w-full" />
      </span>
    );
  }
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full bg-mint font-semibold text-pine ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}
