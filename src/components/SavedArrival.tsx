"use client";

import { useEffect } from "react";
import { SaveCelebration } from "@/components/SaveCelebration";
import { StreakBadge } from "@/components/StreakBadge";
import { ObieQuiz } from "@/components/ObieQuiz";
import { ObieReaction } from "@/components/ObieReaction";

/**
 * The save celebration on /diary/[id], for the saves that land there:
 * "just save" and "ask the community" push to /diary/<id>?saved=1, and the
 * page renders this only for the diary's owner when that flag is present.
 *
 * With it comes the streak badge — the same 🔥 that a correction shows, so
 * a learner who skips the correction still sees their streak grow. The
 * count is worked out on the server by lib/streak's currentStreak. Then
 * Obie's quiz, from earlier diaries (this one left out).
 *
 * The flag is taken off the address straight away with history.replaceState —
 * not router.replace, which would fetch the page again — so a reload, a share
 * or going back later does not celebrate a second time.
 */
export function SavedArrival({ streak, diaryId, text = "" }: { streak: number; diaryId: string; text?: string }) {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("saved")) return;
    url.searchParams.delete("saved");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, []);
  return (
    <>
      <SaveCelebration />
      <ObieReaction text={text} />
      <StreakBadge key={streak} days={streak} />
      <ObieQuiz excludeDiaryId={diaryId} />
    </>
  );
}
