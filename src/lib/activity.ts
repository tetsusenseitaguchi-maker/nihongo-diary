export const REACTIONS: { type: string; label: string; emoji: string }[] = [
  { type: "nice", label: "Nice!", emoji: "👍" },
  { type: "keep_going", label: "Keep going!", emoji: "💪" },
  { type: "great_streak", label: "Great streak!", emoji: "🔥" },
  { type: "congrats", label: "Congrats!", emoji: "🎉" },
];

// Emoji reactions on comments. Unlike diary REACTIONS, a user may have at
// most ONE of these per comment (see CommentReactionBar).
export const COMMENT_REACTIONS: { type: string; emoji: string }[] = [
  { type: "thumbsup", emoji: "👍" },
  { type: "heart", emoji: "❤️" },
  { type: "joy", emoji: "😂" },
  { type: "tada", emoji: "🎉" },
];

export interface ActivityRow {
  id: string;
  user_id: string;
  activity_type: string;
  diary_entry_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

type Translate = (key: string, vars?: Record<string, string | number>) => string;

/** What an activity row says, in the learner's language when `t` is given. */
export function activityMessage(a: ActivityRow, t?: Translate): string {
  const m = a.metadata ?? {};
  const say = (key: string, en: string, vars?: Record<string, string | number>) => {
    const s = t?.(key, vars);
    return s && s !== key ? s : en;
  };
  switch (a.activity_type) {
    case "joined":
      return say("activity.joined", "joined Nihongo Diary 🌱");
    case "wrote_diary":
      return m.is_public ? say("activity.shared", "shared a diary") : say("activity.wrote", "wrote a diary");
    case "shared_diary":
      return say("activity.shared", "shared a diary");
    case "reached_streak":
      return say("activity.streak", `reached a ${m.streak ?? ""}-day streak`, { n: String(m.streak ?? "") });
    case "completed_weekly_goal":
      return say("activity.weekly", `completed ${m.count ?? ""} diaries this week`, { n: String(m.count ?? "") });
    default:
      return say("activity.other", "had some activity");
  }
}

/**
 * "3 hours ago", in the learner's language (Intl.RelativeTimeFormat): 「3時間前」
 * in Japanese, "hace 3 h" in Spanish. Without a locale it stays English, as
 * it always was.
 */
export function relativeTime(iso: string, locale = "en"): string {
  const then = new Date(iso).getTime();
  const diff = Math.max(0, Date.now() - then);
  const min = Math.floor(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  if (min < 1) return rtf.format(0, "second");
  if (min < 60) return rtf.format(-min, "minute");
  const hr = Math.floor(min / 60);
  if (hr < 24) return rtf.format(-hr, "hour");
  const day = Math.floor(hr / 24);
  if (day < 7) return rtf.format(-day, "day");
  const wk = Math.floor(day / 7);
  if (wk < 5) return rtf.format(-wk, "week");
  return new Date(iso).toLocaleDateString(locale);
}
