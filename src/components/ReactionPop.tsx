"use client";

import { useState } from "react";
import { playPop } from "@/lib/sfx";

/**
 * The little pop when a reaction is added: the emoji bounces and six dots
 * fly out. Shared by ReactionBar and CommentReactionBar.
 *
 * Fired from the click itself, before the request, so it answers the tap at
 * once; taking a reaction back does not pop. Each pop has its own key, so
 * tapping again replays it. Motion is in globals.css ("Reaction pop").
 */
export function useReactionPop(): [{ type: string; n: number } | null, (type: string) => void] {
  const [pop, setPop] = useState<{ type: string; n: number } | null>(null);
  const fire = (type: string) => {
    setPop((p) => ({ type, n: (p?.n ?? 0) + 1 }));
    playPop();
  };
  return [pop, fire];
}

/** The emoji, bouncing when it was just added, with its burst of dots. */
export function PoppingEmoji({
  emoji,
  popKey,
  className = "",
}: {
  emoji: string;
  /** A new number each time this emoji is added; null when it is not popping. */
  popKey: number | null;
  className?: string;
}) {
  return (
    <span className={`relative inline-block ${className}`}>
      <span key={popKey ?? "still"} className={`inline-block ${popKey !== null ? "react-pop" : ""}`}>
        {emoji}
      </span>
      {popKey !== null && (
        <span key={`b${popKey}`} aria-hidden className="react-burst pointer-events-none absolute left-1/2 top-1/2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} style={{ ["--a" as string]: `${i * 60 - 90}deg` }} />
          ))}
        </span>
      )}
    </span>
  );
}
