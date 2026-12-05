import Link from "next/link";
import { AvatarFigure } from "@/components/AvatarFigure";
import { LivingAvatar } from "@/components/LivingAvatar";
import { DEFAULT_AVATAR, parseAvatar } from "@/lib/avatar";

/**
 * The top of a profile: the learner's avatar standing on a little patch of
 * ground, alive (looks around, blinks, waves when tapped). Like the top of a
 * Duolingo profile — the person, not a thumbnail.
 *
 * Someone with no avatar: on their own profile, a quiet invitation to make
 * one (a still, faded figure + a button); on someone else's, nothing.
 */
export function ProfileAvatarStage({
  avatar: raw,
  editHref,
  editLabel,
  makeLabel,
  tapLabel,
}: {
  avatar: unknown;
  /** Own profile only: where the edit / make button goes. */
  editHref?: string;
  editLabel?: string;
  makeLabel?: string;
  tapLabel?: string;
}) {
  const avatar = parseAvatar(raw);
  if (!avatar && !editHref) return null;

  return (
    <div className="relative -mx-6 -mt-6 mb-5 flex h-56 items-end justify-center overflow-hidden rounded-t-[inherit] bg-gradient-to-b from-mint/40 to-mint/10">
      <span aria-hidden className="absolute bottom-3 h-12 w-52 rounded-[50%] bg-mint/80" />
      {avatar ? (
        <LivingAvatar avatar={avatar} className="relative mb-3 h-48 w-36" idle label={tapLabel} />
      ) : (
        <div className="relative mb-3 flex h-48 w-full flex-col items-center justify-end">
          <AvatarFigure avatar={DEFAULT_AVATAR} className="h-40 w-32 opacity-35 grayscale" />
          <Link
            href={editHref!}
            className="absolute bottom-10 rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-pine/90"
          >
            {makeLabel}
          </Link>
        </div>
      )}
      {avatar && editHref && (
        <Link
          href={editHref}
          className="absolute right-3 top-3 rounded-full border border-line bg-paper/90 px-3 py-1.5 text-xs font-semibold text-pine backdrop-blur hover:border-moss"
        >
          ✏️ {editLabel}
        </Link>
      )}
    </div>
  );
}
