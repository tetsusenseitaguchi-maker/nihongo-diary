"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui";
import { Avatar } from "@/components/ObiePhoto";
import { ReactionBar } from "@/components/ReactionBar";
import { TagChips } from "@/components/TagChips";
import { activityMessage, relativeTime, type ActivityRow } from "@/lib/activity";
import { countryFlag } from "@/lib/countryFlag";
import { ObieSleeping } from "@/components/ObieSleeping";
import { StreakFlame } from "@/components/StreakFlame";
import { diaryHeadline } from "@/lib/diary-headline";
import { useLocale, useT } from "@/contexts/locale";
import { parseAvatar } from "@/lib/avatar";

export type FeedItem = {
  /**
   * The activity_feed row this card reacts against.
   *
   * Always present on Following, which is built out of activity rows in the
   * first place. Discovery starts from diaries and looks the activity row up
   * afterwards, so it may be empty — reactions hang off activity_feed, and a
   * diary without one has nothing to hang them on. Empty means the reaction
   * bar is left off that card rather than pointed at a row that is not there.
   */
  activityId: string;
  userId: string;
  activityType: string;
  diaryEntryId: string | null;
  createdAt: string;
  authorName: string;
  authorUsername: string | null;
  authorAvatar: string | null;
  /** profiles.avatar (the drawn avatar), raw; used when there is no photo. */
  authorFigure?: unknown;
  authorCountry: string | null;
  diaryIsPublic: boolean;
  diaryTitle: string | null;
  diaryTags: string[];
  diarySnippet: string;
  hasCorrectionResult: boolean;
  seekingPeerCorrection: boolean;
  streak: number;
  monthlyCount: number;
  reactionCounts: Record<string, number>;
  myReactions: string[];
};

/** Exported so the Discovery timeline renders the identical card. */
export function FeedCard({ item }: { item: FeedItem }) {
  const t = useT();
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const isDiary =
    item.activityType === "wrote_diary" || item.activityType === "shared_diary";
  const isPublicDiary = isDiary && item.diaryIsPublic && !!item.diaryEntryId;

  const activityRow: ActivityRow = {
    id: item.activityId,
    user_id: item.userId,
    activity_type: item.activityType,
    diary_entry_id: item.diaryEntryId,
    metadata: {},
    created_at: item.createdAt,
  };

  return (
    <Card accent="none" className="overflow-hidden p-0">
      <div className="p-4">
        {/* Header: one line of who and when. The streak is a small figure
            beside the name; "wrote a diary" is left unsaid on a diary card
            and kept for the other kinds of activity. */}
        <div className="flex items-center gap-3">
          <Link
            href={item.authorUsername ? `/profile/${item.authorUsername}` : "#"}
            className="shrink-0"
          >
            {item.authorAvatar && !parseAvatar(item.authorFigure) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.authorAvatar}
                alt={item.authorName}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <Avatar
                initials={item.authorName.slice(0, 2).toUpperCase()}
                avatar={item.authorFigure}
                size={40}
              />
            )}
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-1.5">
              {item.authorUsername ? (
                <Link
                  href={`/profile/${item.authorUsername}`}
                  className="truncate font-semibold text-ink hover:text-pine"
                >
                  {item.authorName}
                </Link>
              ) : (
                <span className="truncate font-semibold text-ink">{item.authorName}</span>
              )}
              {countryFlag(item.authorCountry) && (
                <span className="text-sm leading-none">{countryFlag(item.authorCountry)}</span>
              )}
              {item.streak >= 2 && (
                <span
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-ink/70"
                  title={`${item.streak}${t("common.days")}`}
                >
                  <StreakFlame className="h-3.5 w-3.5" days={item.streak} />
                  {item.streak}
                </span>
              )}
            </div>
            <p className="text-xs text-muted">{relativeTime(item.createdAt, locale)}</p>
          </div>
        </div>

        {!isDiary && <p className="mt-2 text-sm text-ink/75">{activityMessage(activityRow, t)}</p>}

        {/* Public diary: just its headline — the title, or the first
            sentence. Tapping it opens the text below, with the way into the
            diary; a wall of someone else's Japanese is too much at a glance,
            above all for a beginner. */}
        {isPublicDiary && (item.diaryTitle || item.diarySnippet) && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="group flex w-full items-start gap-2 text-left"
            >
              <span className="min-w-0 flex-1 font-serif text-base font-bold leading-snug text-pine group-hover:underline">
                {diaryHeadline(item.diaryTitle, item.diarySnippet)}
              </span>
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className={`mt-1 h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {open && (
              <div className="quiz-q-in mt-1.5">
                {item.diarySnippet && (
                  <p className="font-jp text-[15px] leading-relaxed text-ink line-clamp-4">{item.diarySnippet}</p>
                )}
                <Link
                  href={`/diary/${item.diaryEntryId}`}
                  className="mt-1.5 inline-block text-sm font-semibold text-moss-600 hover:text-pine"
                >
                  {t("feed.readDiary")}
                </Link>
              </div>
            )}
            {(item.diaryTags.length > 0 || item.seekingPeerCorrection || !item.hasCorrectionResult) && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {item.seekingPeerCorrection ? (
                  <span className="rounded-full bg-apricot/15 px-2.5 py-0.5 text-[11px] font-bold text-ink/80">
                    {t("feed.seekingCorrection")}
                  </span>
                ) : !item.hasCorrectionResult ? (
                  <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold text-ink/70">
                    {t("feed.noCorrectionYet")}
                  </span>
                ) : null}
                {item.diaryTags.length > 0 && <TagChips tags={item.diaryTags} />}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reaction + comment row */}
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5">
        {/* Never falsy on Following — every item there came from an activity
            row. The guard is for Discovery, where a diary may have none. */}
        {item.activityId && (
          <ReactionBar
            activityId={item.activityId}
            initialCounts={item.reactionCounts}
            initialMine={item.myReactions}
            compact
          />
        )}
        {isPublicDiary && item.diaryEntryId && (
          <Link
            href={`/diary/${item.diaryEntryId}#comments`}
            className="press-in ml-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-paper px-3 text-xs font-semibold text-ink/70 transition-colors hover:border-moss/40 hover:bg-mint/40"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 18l-1 3 4-2h9a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v7a3 3 0 0 0 1 3z" />
            </svg>
            {t("feed.comment")}
          </Link>
        )}
      </div>
    </Card>
  );
}

export function FeedTimeline({
  initialItems,
  feedUserIds,
  currentUserId,
  userStats,
  hasMore: initialHasMore,
}: {
  initialItems: FeedItem[];
  feedUserIds: string[];
  currentUserId: string;
  userStats: Record<string, { streak: number; monthlyCount: number }>;
  hasMore: boolean;
}) {
  const t = useT();
  const [items, setItems] = useState<FeedItem[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialHasMore);

  async function loadMore() {
    if (loading || !hasMore || items.length === 0) return;
    setLoading(true);
    const cursor = items[items.length - 1].createdAt;
    const supabase = createClient();

    const { data: actData } = await supabase
      .from("activity_feed")
      .select("id, user_id, activity_type, diary_entry_id, metadata, created_at")
      .in("user_id", feedUserIds)
      .lt("created_at", cursor)
      .order("created_at", { ascending: false })
      .limit(20);

    if (!actData || actData.length === 0) {
      setHasMore(false);
      setLoading(false);
      return;
    }

    const authorIds = Array.from(new Set(actData.map((a) => a.user_id)));
    const activityIds = actData.map((a) => a.id);
    const diaryIds = actData
      .filter((a) => a.diary_entry_id)
      .map((a) => a.diary_entry_id as string);

    const [{ data: profileData }, { data: rxData }, { data: dData }] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url, avatar, country")
        .in("id", authorIds),
      activityIds.length
        ? supabase
            .from("reactions")
            .select("activity_id, reaction_type, user_id")
            .in("activity_id", activityIds)
        : Promise.resolve({ data: [] }),
      diaryIds.length
        ? supabase
            .from("diary_entries")
            .select("id, is_public, title, tags, original_text, corrected_japanese, seeking_peer_correction")
            .in("id", diaryIds)
        : Promise.resolve({ data: [] }),
    ]);

    type Profile = { id: string; username: string | null; display_name: string | null; avatar_url: string | null; avatar?: unknown; country: string | null };
    const profileMap = new Map<string, Profile>(
      (profileData ?? []).map((p) => [p.id, p as Profile]),
    );

    type DiaryMeta = { id: string; is_public: boolean; title: string | null; tags: string[]; original_text: string; corrected_japanese: string | null; seeking_peer_correction: boolean };
    const diaryMap = new Map<string, DiaryMeta>(
      (dData ?? []).map((d) => [d.id, d as DiaryMeta]),
    );

    const rxCounts = new Map<string, Record<string, number>>();
    const rxMine = new Map<string, string[]>();
    for (const r of rxData ?? []) {
      const c = rxCounts.get(r.activity_id) ?? {};
      c[r.reaction_type] = (c[r.reaction_type] ?? 0) + 1;
      rxCounts.set(r.activity_id, c);
      if (r.user_id === currentUserId)
        rxMine.set(r.activity_id, [...(rxMine.get(r.activity_id) ?? []), r.reaction_type]);
    }

    const newItems: FeedItem[] = actData.map((a) => {
      const p = profileMap.get(a.user_id);
      const d = a.diary_entry_id ? diaryMap.get(a.diary_entry_id) : undefined;
      const body = d?.original_text ?? "";
      const stats = userStats[a.user_id] ?? { streak: 0, monthlyCount: 0 };
      return {
        activityId: a.id,
        userId: a.user_id,
        activityType: a.activity_type,
        diaryEntryId: a.diary_entry_id ?? null,
        createdAt: a.created_at,
        authorName: p?.display_name || p?.username || "Learner",
        authorUsername: p?.username ?? null,
        authorAvatar: p?.avatar_url ?? null,
        authorFigure: p?.avatar ?? null,
        authorCountry: p?.country ?? null,
        diaryIsPublic: Boolean(d?.is_public),
        diaryTitle: d?.title ?? null,
        diaryTags: d?.tags ?? [],
        diarySnippet: body ? body.slice(0, 100) + (body.length > 100 ? "…" : "") : "",
        hasCorrectionResult: d?.corrected_japanese != null,
        seekingPeerCorrection: d?.seeking_peer_correction ?? false,
        streak: stats.streak,
        monthlyCount: stats.monthlyCount,
        reactionCounts: rxCounts.get(a.id) ?? {},
        myReactions: rxMine.get(a.id) ?? [],
      };
    });

    setItems((prev) => [...prev, ...newItems]);
    if (actData.length < 20) setHasMore(false);
    setLoading(false);
  }

  if (items.length === 0) {
    return (
      <Card tour="feed-empty" className="flex flex-col items-center gap-3 p-8 text-center">
        {/* This state had no illustration at all, and it is one every new
            learner reaches: the feed is built from people you follow, and on
            day one you follow nobody. Obie asleep says the same thing the
            heading does — quiet, not broken — without blaming the reader for
            it. He is the only one of these that breathes; see globals.css for
            why a loop is right here and nowhere else.
            alt="" as with the history empty state: the heading and the line
            under it already carry the meaning. */}
        <ObieSleeping className="mx-auto h-30 w-40" />
        <p className="font-serif text-lg font-bold text-pine">{t("feed.empty")}</p>
        <p className="mx-auto max-w-sm text-sm text-ink/70">{t("feed.emptyDesc")}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4" data-tour="feed-timeline">
      {items.map((item, i) =>
        i === 0 ? (
          // The tour's feed step points here (lib/tour/steps.ts).
          <div key={item.activityId} data-tour="feed-first">
            <FeedCard item={item} />
          </div>
        ) : (
          <FeedCard key={item.activityId} item={item} />
        ),
      )}
      {hasMore && (
        <button
          onClick={loadMore}
          disabled={loading}
          className="w-full rounded-xl border border-line bg-paper py-3 text-sm font-semibold text-ink/70 transition-colors hover:bg-mint/40 disabled:opacity-60"
        >
          {loading ? t("common.loading") : t("feed.loadMore")}
        </button>
      )}
    </div>
  );
}
