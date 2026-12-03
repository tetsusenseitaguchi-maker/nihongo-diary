import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui";
import { Icon } from "@/components/icons";
import { MiniCalendar } from "@/components/MiniCalendar";
import { Furigana } from "@/components/Furigana";
import { Avatar } from "@/components/ObiePhoto";
import { DashboardObie } from "@/components/DashboardObie";
import { WardrobeHint } from "@/components/WardrobeHint";
import { ObieWalk } from "@/components/ObieWalk";
import { obieMood } from "@/lib/obie-mood";
import { computeStats, type DiaryRow } from "@/lib/diary";
import { monthLabel } from "@/lib/dates";
import { getLocaleFromCookie, getServerT } from "@/lib/i18n-server";
import { getTimezoneFromCookie } from "@/lib/tz-server";
import { nowInTZ, previousDay, todayInTZ, startOfWeek } from "@/lib/date-tz";
import { isNativeRequest } from "@/lib/native";
import { hasDictation } from "@/lib/dictation";
import { AudioIntroModal } from "@/components/AudioIntroModal";
import { WebPushBanner } from "@/components/WebPushBanner";
import { WeeklyGoalCard, type WeekDay } from "@/components/WeeklyGoalCard";
import { DashboardQuizButton } from "@/components/DashboardQuizButton";
import { promptForDate } from "@/lib/writing-prompts";
import { countryFlag } from "@/lib/countryFlag";
import { diaryHeadline } from "@/lib/diary-headline";
import { TodayDiaryToggle } from "@/components/TodayDiaryToggle";
import { LastWeekCard } from "@/components/LastWeekCard";
import { OnThisDayCard } from "@/components/OnThisDayCard";
import { onThisDay } from "@/lib/on-this-day";
import { GrowthCard } from "@/components/GrowthCard";
import { computeGrowth, growthWindowStart } from "@/lib/growth";
import { DailyRecapOverlay } from "@/components/DailyRecapOverlay";

export const dynamic = "force-dynamic";

/**
 * Days written before the third hero card appears at all.
 *
 * Three, because the numbers it shows are only encouraging once there is
 * something in them. Measured on production: the median writer has written on
 * ONE day and 114 characters in total, and half of everyone who signed up has
 * never written at all. A band reading "1 day / 114 characters" is not a
 * record of progress, it is a receipt for how little has happened — aimed at
 * exactly the learner most likely to leave.
 *
 * Below the threshold nothing is drawn. No placeholder, no "0 days", no
 * "2 more to unlock": a target printed next to an empty number is the same
 * scolding by another route — the same reason the streak refuses to print a 0
 * next to its flame.
 */
const CUMULATIVE_MIN_DAYS = 3;

/**
 * Whose clock the weekly goal's week belongs to.
 *
 * ⚠️ Pinned, and it is the only thing in this codebase that is. Everything else
 * dates by the learner: diary_date is written with todayInTZ(getClientTZ()),
 * streak.ts takes todayStr from its caller, layout.tsx reads the user_tz
 * cookie, api/report/weekly uses profiles.timezone, and both push functions use
 * `now() at time zone tzn.name`. This one constant is a deliberate exception —
 * one week boundary for everyone rather than 923 of them.
 *
 * What it costs, measured: a diary written Sunday 23:00 in Los Angeles gets
 * diary_date 2026-08-16 while the Tokyo week already starts 2026-08-17, so it
 * lands in the previous week. Across all 2,149 entries that mismatch hits 6
 * (0.3%) — small today, and it grows with every learner west of Japan
 * (New York 119, Calcutta 66, Los Angeles 65, Tokyo 62).
 *
 * To revisit: change this line to the learner's timezone, which the page has
 * already resolved as `tz` below. Nothing else needs to move.
 */
const WEEK_TZ = "Asia/Tokyo";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const tz = await getTimezoneFromCookie();

  const [{ data: profile }, { data }, weeklyGoal] = await Promise.all([
    supabase
      .from("profiles")
      // ⚠️ Keep this select narrow. One absent column errors the whole query,
      // profile comes back null, and the hero loses its name — the shape of
      // the incident tts/route.ts:187 documents.
      .select("display_name, username, avatar_url")
      .eq("id", user.id)
      .single(),
    supabase
      .from("diary_entries")
      // natural_japanese is appended, never in place of anything: one absent
      // column errors the whole query, and that is how every user once became
      // Free. It feeds hasDictation() for the audio announcement's "try it".
      // title is appended the same way: the headline the home screen shows in
      // place of the full text (the history page selects it too).
      //
      // ⚠️ No .limit(), and Obie's walk depends on that: it draws one footprint
      // per row returned, so a limit here would stop the road at that number.
      // Give the walk its own count before ever adding one.
      .select(
        "id, diary_date, original_text, corrected_japanese, english_explanation, level, correction_style, natural_japanese, title",
      )
      .eq("user_id", user.id)
      .order("diary_date", { ascending: false })
      .order("created_at", { ascending: false }),
    // Third in the same Promise.all, so it costs a query but no round trip.
    // Its own table on purpose — never a column on profiles, whose select is
    // the one that takes the whole page down when a column goes missing.
    supabase
      .from("weekly_goals")
      .select("target_days")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const t = await getServerT();

  // Read off `data` rather than `entries`: DiaryRow does not carry
  // natural_japanese, and widening that type would reach every other consumer
  // of computeStats for the sake of one id. The most recent entry with a
  // sentence worth dictating; null when the learner has none, in which case the
  // announcement points at /write instead of at an exercise it cannot set.
  const dictationDiaryId =
    ((data ?? []) as { id: string; natural_japanese: string | null }[]).find((row) =>
      hasDictation(row.natural_japanese),
    )?.id ?? null;
  const isNative = await isNativeRequest();

  const entries = (data ?? []) as DiaryRow[];
  const { year, month, day: today, dateStr: todayStr } = nowInTZ(tz);
  const stats = computeStats(entries, todayStr);
  // A diary from exactly a week / month / … ago, when there is one.
  const thatDay = onThisDay(todayStr, entries);
  // Growth over the last eight weeks: lengths come from the rows above; the
  // number of corrections needs key_mistakes, read for the window only (it is
  // not in the main select, which has no limit).
  const { data: fixRows } = await supabase
    .from("diary_entries")
    .select("diary_date, key_mistakes")
    .eq("user_id", user.id)
    .gte("diary_date", growthWindowStart(todayStr))
    .not("key_mistakes", "is", null);
  const growth = computeGrowth(
    todayStr,
    entries,
    (fixRows ?? []).map((r) => ({
      diary_date: r.diary_date as string,
      fixes: Array.isArray(r.key_mistakes) ? r.key_mistakes.length : 0,
    })),
  );

  /**
   * Everything the learner has ever written, in characters.
   *
   * Computed here rather than in computeStats on purpose. That function is
   * called by four pages and two of them — profile/page.tsx and
   * profile/[username]/page.tsx — hand it rows built from a `diary_date`-only
   * select, cast through `as DiaryRow`. original_text is undefined in those
   * callers, so a character count living inside computeStats would be NaN on
   * two pages to serve one. This page is the only caller that actually selects
   * the column, and the only one that shows the number.
   *
   * ⚠️ original_text, NEVER original_text_ruby. The ruby column is the same
   * prose wrapped in <ruby>漢字<rt>かんじ</rt></ruby> markup, and counting it
   * would report 774,642 characters where the learners actually wrote 159,151
   * — a 387% overstatement, measured across all 2,140 entries. original_text is
   * the raw textarea value and carries no markup at all: zero entries contain
   * a `<ruby>`, and zero contain any HTML tag.
   *
   * Code points, not `.length`: UTF-16 counts an emoji as two, and a learner
   * who ends a sentence with 🌸 has not written an extra character. Grapheme
   * clusters would be more exact still and are not worth an Intl.Segmenter here
   * — the text being counted is Japanese prose.
   *
   * Whitespace and zero-width characters are dropped. A line break is not a
   * character the learner wrote, and leaving them in would let blank lines pad
   * the figure — which matters for a number whose whole job is to be a total
   * that only ever grows. 1.66% of the corpus, so the honest number is barely
   * smaller; the point is that it cannot be gamed.
   *
   * No new query and no new bytes: `data` above already carries original_text
   * for every entry, and the heaviest account in production is 54 entries and
   * 16 KB.
   */
  const totalChars = entries.reduce(
    (n, e) => n + [...(e.original_text ?? "")].filter((c) => !/[\s​-‍﻿]/u.test(c)).length,
    0,
  );
  const showCumulative = stats.totalDays >= CUMULATIVE_MIN_DAYS;

  /**
   * Days written so far in the current week.
   *
   * diary_date, not created_at — the same basis as the streak, the cumulative
   * card, the calendar and the notifications. Counting by "the day you pressed
   * save" would close the backfill loophole (a 「昨日」 entry can add a day to a
   * week it was not written in) but would make this the FOURTH definition of a
   * day in the app, next to three streaks that already disagree. The loophole is
   * worth 13 entries out of 2,149 (0.6%), and it is a promise the learner made
   * to themselves; a fourth definition is what has actually cost this codebase.
   *
   * No new query: `entries` is already here, and only diary_date is read — not
   * a character of the text.
   *
   * A row is null-guarded rather than trusted: weekly_goals may not exist in
   * every environment, and a failed read must cost the card, not the page.
   */
  const weekStart = startOfWeek(todayInTZ(WEEK_TZ));
  const daysThisWeek = new Set(
    entries.filter((e) => e.diary_date >= weekStart).map((e) => e.diary_date),
  ).size;
  const weeklyTarget = (weeklyGoal?.data?.target_days as number | null | undefined) ?? null;


  const displayName = profile?.display_name || profile?.username || "Learner";
  const recent = entries.slice(0, 4);

  /**
   * Which Obie stands in the hero today.
   *
   * Every input is already above: stats.today is today's entry or null,
   * currentStreak is read and never recomputed, and daysThisWeek and
   * weeklyTarget were worked out for the weekly goal card. No query, no new
   * column, and no fourth definition of a day — see lib/obie-mood.ts for the
   * ordering and for why there is no "you have been away" state.
   */
  const obie = obieMood({
    wroteToday: stats.today !== null,
    currentStreak: stats.currentStreak,
    daysThisWeek,
    weeklyTarget,
  });

  // ── Yesterday's sentence, offered again today ────────────────────────────
  // The other half of the two-day loop. The push notification does the same job
  // on iOS, but push only exists inside the Capacitor shell (PushRegistrar
  // returns early in a browser), so for everyone on the web THIS is the way
  // back in — which is why it is built first and placed where it cannot be
  // missed.
  //
  // `data` rather than `entries`, for the same reason the announcement above
  // reads it: DiaryRow does not carry natural_japanese.
  //
  // Newest first is already the order of the query (diary_date desc,
  // created_at desc), so find() takes the last thing they wrote yesterday.
  // Deliberately ONE, even when a paid learner wrote several: a column of
  // review cards turns the dashboard into a homework list, and the day this is
  // shaping is one sentence long.
  const yesterdayStr = previousDay(todayStr);
  const yesterdayDiary =
    ((data ?? []) as { id: string; diary_date: string; natural_japanese: string | null }[]).find(
      (row) => row.diary_date === yesterdayStr && hasDictation(row.natural_japanese),
    ) ?? null;

  // Only asked when there is something to ask about. Every attempt at this one
  // diary is a handful of rows at most — one per day it was practised — so this
  // reads them all rather than asking twice.
  let reviewDiaryId: string | null = null;
  let reviewIsSecondTime = false;
  if (yesterdayDiary) {
    const { data: attempts } = await supabase
      .from("dictation_attempts")
      .select("usage_date")
      .eq("user_id", user.id)
      .eq("diary_entry_id", yesterdayDiary.id);

    const dates = (attempts ?? []).map((a) => a.usage_date as string);
    // Done today already — the loop is closed and the card has nothing to add.
    if (!dates.includes(todayStr)) {
      reviewDiaryId = yesterdayDiary.id;
      // Whether they actually did it yesterday decides the wording, not whether
      // the card appears. Someone who wrote but never dictated is exactly who
      // this should reach; telling them to do it "again" would just be wrong.
      reviewIsSecondTime = dates.length > 0;
    }
  }

  // ── For the redesigned layout ─────────────────────────────────────────────
  const locale = await getLocaleFromCookie();
  const utc = (d: string) => new Date(`${d}T00:00:00Z`);
  // The seven days of the weekly goal's week (WEEK_TZ, as daysThisWeek), each
  // marked written or not by diary_date — the same basis as the count.
  const writtenDates = new Set(entries.map((e) => e.diary_date));
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = utc(weekStart);
    d.setUTCDate(d.getUTCDate() + i);
    const iso = d.toISOString().slice(0, 10);
    return {
      label: d.toLocaleDateString(locale, { weekday: "narrow", timeZone: "UTC" }),
      written: writtenDates.has(iso),
      today: iso === todayStr,
    };
  });
  const dateLabel = utc(todayStr).toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    weekday: "long",
    timeZone: "UTC",
  });
  // The same prompt /write opens with today (promptForDate on the learner's day).
  const prompt = promptForDate(todayStr);

  // ── Last week, on the first two days of this one ─────────────────────────
  // Same week as the weekly goal (WEEK_TZ). Days, diaries and characters come
  // from `entries`; saved words are one count on vocabulary_entries. Only
  // worked out, and only shown, on Monday and Tuesday, and only if the
  // learner wrote at all last week — an empty week gets no report card.
  const lastWeekStart = (() => {
    const d = utc(weekStart);
    d.setUTCDate(d.getUTCDate() - 7);
    return d.toISOString().slice(0, 10);
  })();
  const weekdayIndex = (utc(todayInTZ(WEEK_TZ)).getUTCDay() + 6) % 7; // Monday = 0
  const lastWeekEntries = entries.filter((e) => e.diary_date >= lastWeekStart && e.diary_date < weekStart);
  let lastWeek: { days: number; diaries: number; chars: number; words: number } | null = null;
  if (weekdayIndex <= 1 && lastWeekEntries.length > 0) {
    const { count } = await supabase
      .from("vocabulary_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", `${lastWeekStart}T00:00:00+09:00`)
      .lt("created_at", `${weekStart}T00:00:00+09:00`);
    lastWeek = {
      days: new Set(lastWeekEntries.map((e) => e.diary_date)).size,
      diaries: lastWeekEntries.length,
      chars: lastWeekEntries.reduce(
        (n, e) => n + [...(e.original_text ?? "")].filter((c) => !/[\s\u200b-\u200d\ufeff]/u.test(c)).length,
        0,
      ),
      words: count ?? 0,
    };
  }

  // ── From people you follow: their two newest public diaries ──────────────
  // Read only. Blocks in either direction are left out, as the feed does.
  const [{ data: followRows }, { data: blockedByMe }, { data: blockedMe }] = await Promise.all([
    supabase.from("follows").select("following_id").eq("follower_id", user.id).limit(500),
    supabase.from("blocks").select("blocked_id").eq("blocker_id", user.id),
    supabase.from("blocks").select("blocker_id").eq("blocked_id", user.id),
  ]);
  const blocked = new Set<string>([
    ...(blockedByMe ?? []).map((r) => r.blocked_id as string),
    ...(blockedMe ?? []).map((r) => r.blocker_id as string),
  ]);
  const followIds = (followRows ?? []).map((r) => r.following_id as string).filter((id) => !blocked.has(id));
  let community: { id: string; text: string; name: string; initials: string; flag: string }[] = [];
  if (followIds.length > 0) {
    const { data: posts } = await supabase
      .from("diary_entries")
      .select("id, user_id, original_text, title")
      .in("user_id", followIds)
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(2);
    const authorIds = [...new Set((posts ?? []).map((p) => p.user_id as string))];
    const { data: authors } = authorIds.length
      ? await supabase.from("profiles").select("id, display_name, username, country").in("id", authorIds)
      : { data: [] as { id: string; display_name: string | null; username: string | null; country: string | null }[] };
    const byId = new Map((authors ?? []).map((a) => [a.id as string, a]));
    community = (posts ?? []).map((p) => {
      const a = byId.get(p.user_id as string);
      const name = (a?.display_name || a?.username || "Learner") as string;
      return {
        id: p.id as string,
        text: diaryHeadline(p.title as string | null, p.original_text as string | null),
        name,
        initials: name.slice(0, 2).toUpperCase(),
        flag: countryFlag(a?.country as string | null),
      };
    });
  }

  return (
    <div className="space-y-5">
      {/* One-time, and it holds its own screen back until the tour has been
          seen — see the comment in AudioIntroModal. */}
      <AudioIntroModal dictationDiaryId={dictationDiaryId} isNative={isNative} />

      {/* 「今日のあなた」. Every figure is one the cards below are about to show
          — passed down, never recomputed, so the overlay cannot disagree with
          the page it is covering. Costs no query and no fetch. It defers to the
          tour and shows at most once a day; see the component for both. */}
      <DailyRecapOverlay
        weeklyTarget={weeklyTarget}
        daysThisWeek={daysThisWeek}
        currentStreak={stats.currentStreak}
        totalChars={totalChars}
      />

      {/* Renders nothing unless this browser can subscribe, has not already,
          has not closed it, and belongs to someone who has written or finished
          the tour — so it costs no space on a first visit, when the tour is
          already asking for attention. hasWritten is entries.length off the
          query above; no select is widened for it. */}
      <WebPushBanner hasWritten={entries.length > 0} />

      {/* Date and greeting. The learner's photo lives in the top bar, so it
          is not repeated here. */}
      <header className="px-1">
        <p className="text-sm text-muted">{dateLabel}</p>
        <h1 className="font-serif text-2xl font-bold text-pine">{t("dashboard.greeting", { name: displayName })}</h1>
      </header>

      {/* One column on a phone; on a wide screen the day's work on the left
          (today, the week, yesterday's sentence, the walk, recent diaries) and
          the wider view on the right (calendar, people you follow, totals). */}
      <div className="grid gap-7 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          {lastWeek && <LastWeekCard weekKey={lastWeekStart} {...lastWeek} />}
          {stats.today ? (
            /* ── Today, written: the diary itself on lined paper ── */
            <section aria-label={t("dashboard.todayDiary")} className="rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                    stats.today.corrected_japanese ? "bg-mint text-pine" : "bg-sand text-ink/80"
                  }`}
                >
                  {stats.today.corrected_japanese && (
                    <svg aria-hidden viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4L19 7" />
                    </svg>
                  )}
                  {stats.today.corrected_japanese ? t("dashboard.today.corrected") : t("dashboard.today.saved")}
                </span>
                {stats.today.level && <span className="text-xs text-muted">{stats.today.level}</span>}
              </div>
              <div className="mt-3 flex items-end gap-3">
                <TodayDiaryToggle
                  headline={diaryHeadline(stats.today.title, stats.today.original_text)}
                  text={stats.today.original_text}
                />
                <Link
                  href="/stamps#wardrobe"
                  aria-label={t("wardrobe.open")}
                  title={t("wardrobe.open")}
                  className="press-in relative block shrink-0"
                >
                  <DashboardObie mood={obie} todayStr={todayStr} />
                  {/* Tap Obie → his wardrobe. The badge says so at a glance. */}
                  <span aria-hidden className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border border-line bg-paper text-xs shadow-card">👕</span>
                  <WardrobeHint />
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/diary/${stats.today.id}`}
                  className="press-in flex h-12 flex-1 items-center justify-center rounded-full bg-pine px-5 font-bold text-cream transition-colors hover:bg-pine/90"
                >
                  {stats.today.corrected_japanese ? t("dashboard.today.seeCorrection") : t("dashboard.today.open")}
                </Link>
                <DashboardQuizButton todayId={stats.today.id} className="flex-1" />
              </div>
            </section>
          ) : (
            /* ── Today, not yet written: the one thing to do ── */
            <section aria-label={t("dashboard.todayDiary")} className="relative overflow-hidden rounded-[var(--radius-card)] bg-pine p-5 text-cream sm:p-7">
              {/* The learner's own profile picture as the backdrop, only lightly
                  softened so the picture still reads (the first version blurred
                  it into colour and it was hard to tell what it was), so this card is theirs rather than a
                  generic green panel (2026-12-03, replacing the grid texture).
                  A pine wash on top keeps the cream text readable whatever the
                  photo is. Without a picture: plain pine with a soft moss glow. */}
              {profile?.avatar_url ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.avatar_url}
                    alt=""
                    aria-hidden
                    className="today-backdrop pointer-events-none absolute inset-0 h-full w-full object-cover blur-[3px]"
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-pine/55 via-pine/35 to-pine/85" />
                </>
              ) : (
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(120%_90%_at_100%_0%,rgb(110_150_120/0.45),transparent_60%)]"
                />
              )}
              <div className="relative flex items-end gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-cream/70">{t("dashboard.todayDiary")}</p>
                  <h2 className="mt-1 font-serif text-[26px] font-bold leading-snug text-balance text-cream drop-shadow-[0_1px_6px_rgb(0_0_0/0.35)] sm:text-3xl">
                    {t("dashboard.today.headline")}
                  </h2>
                </div>
                <Link
                  href="/stamps#wardrobe"
                  aria-label={t("wardrobe.open")}
                  title={t("wardrobe.open")}
                  className="press-in relative block shrink-0"
                >
                  <DashboardObie mood={obie} todayStr={todayStr} />
                  {/* Tap Obie → his wardrobe. The badge says so at a glance. */}
                  <span aria-hidden className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border border-line bg-paper text-xs shadow-card">👕</span>
                  <WardrobeHint />
                </Link>
              </div>
              {prompt && (
                <Link
                  href="/write"
                  className="relative mt-4 block rounded-2xl border border-cream/15 bg-cream/10 px-4 py-3 transition-colors hover:bg-cream/15"
                >
                  <span className="block text-[11px] text-cream/70">{t("dashboard.today.prompt")}</span>
                  <span className="block font-jp text-[15px] font-medium text-cream">
                    <Furigana text={prompt.jp} />
                  </span>
                </Link>
              )}
              {/* data-tour: the tour spotlights this CTA. */}
              <Link
                href="/write"
                data-tour="write-cta"
                className="press-in relative mt-4 flex h-[52px] items-center justify-center gap-2 rounded-full bg-cream text-base font-bold text-pine transition-colors hover:bg-paper"
              >
                <Icon.pen className="h-5 w-5" /> {t("dashboard.writeCTA")}
              </Link>
            </section>
          )}

          {thatDay && (
            <OnThisDayCard
              id={thatDay.entry.id}
              label={t(`dashboard.onThisDay.${thatDay.ago}`)}
              headline={diaryHeadline(thatDay.entry.title ?? null, thatDay.entry.original_text ?? null)}
              snippet={thatDay.entry.title ? (thatDay.entry.original_text ?? "") : ""}
              readLabel={t("dashboard.onThisDay.read")}
            />
          )}
          <WeeklyGoalCard
            userId={user.id}
            initialTarget={weeklyTarget}
            daysThisWeek={daysThisWeek}
            currentStreak={stats.currentStreak}
            week={week}
          />

          {/* Yesterday's sentence: the one thing here that expires, so it sits
              right under the week. Absent on most visits. */}
          {reviewDiaryId && (
            <Link
              href={`/dictation/${reviewDiaryId}`}
              className="press-in flex items-center gap-3 rounded-2xl bg-mint/60 px-4 py-3 transition-colors hover:bg-mint"
            >
              <Icon.speaker className="h-6 w-6 shrink-0 text-moss-600" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-pine">{t("dashboard.review.title")}</span>
                <span className="block text-xs text-ink/75">
                  {reviewIsSecondTime ? t("dashboard.review.bodyAgain") : t("dashboard.review.bodyFirst")}
                </span>
              </span>
              <Icon.arrow className="h-4 w-4 shrink-0 text-muted" />
            </Link>
          )}

          {/* ── Obie's walk ───────────────────────────────────────────────
              One footprint per diary, in total. id and diary_date only,
              oldest first. min-w-0 because the road scrolls inside it. */}
          <ObieWalk
            steps={entries.map(({ id, diary_date }) => ({ id, diary_date })).reverse()}
            todayStr={todayStr}
            className="min-w-0"
          />

          {/* Recent diaries */}
          <section aria-label={t("dashboard.recentDiaries")}>
            <SectionHead title={t("dashboard.recentDiaries")} href="/history" link={t("common.seeAll")} />
            {recent.length === 0 ? (
              <p className="py-4 text-sm text-muted">{t("dashboard.noRecent")}</p>
            ) : (
              <ul className="divide-y divide-line border-t border-line">
                {recent.map((e) => {
                  const d = utc(e.diary_date);
                  return (
                    <li key={e.id}>
                      <Link href={`/diary/${e.id}`} className="group flex items-center gap-4 py-3">
                        <span className="w-10 shrink-0 text-center leading-tight">
                          <span className="block font-serif text-xl font-bold text-pine">{d.getUTCDate()}</span>
                          <span className="text-[11px] text-muted">
                            {d.toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" })}
                          </span>
                        </span>
                        <span className="min-w-0 flex-1 truncate font-jp text-sm text-ink group-hover:text-pine">{diaryHeadline(e.title, e.original_text)}</span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            e.corrected_japanese ? "bg-mint text-pine" : "bg-sand text-ink/80"
                          }`}
                        >
                          {e.corrected_japanese ? t("dashboard.today.corrected") : t("dashboard.today.saved")}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="min-w-0 space-y-6 lg:col-span-5">
          {/* From two weeks with diaries in the last eight: one week is no trend. */}
          {growth.activeWeeks >= 2 && <GrowthCard summary={growth} t={t} locale={locale} />}
          {/* The month, on wide screens only. On a phone the week strip above
              carries the same thing, and the full calendar is one tap away. */}
          <Card className="hidden p-5 lg:block">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-pine">{t("dashboard.calendar")}</h2>
              <span className="text-sm font-medium text-muted">{monthLabel(year, month, locale)}</span>
            </div>
            <MiniCalendar year={year} month={month} activeDays={stats.activeDaysThisMonth} today={today} locale={locale} />
            <div className="mt-3 border-t border-line pt-3 text-right">
              <Link href="/calendar" className="text-sm font-semibold text-moss-600 hover:text-pine">{t("dashboard.seeCalendar")}</Link>
            </div>
          </Card>

          {/* People you follow: their newest public diaries, or the way to
              find some. Real diaries rather than a description of the feed. */}
          <section aria-label={t("dashboard.community.title")}>
            <SectionHead title={t("dashboard.community.title")} href="/feed" link={t("dashboard.community.cta")} />
            {community.length === 0 ? (
              <p className="border-t border-line py-3 text-sm text-ink/75">{t("dashboard.community.empty")}</p>
            ) : (
              <ul className="divide-y divide-line border-t border-line">
                {community.map((c) => (
                  <li key={c.id}>
                    <Link href={`/diary/${c.id}`} className="group flex items-center gap-3 py-3">
                      <Avatar initials={c.initials} size={36} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-pine">
                          {c.name} {c.flag && <span aria-hidden>{c.flag}</span>}
                        </span>
                        <span className="block truncate font-jp text-sm text-ink group-hover:text-pine">{c.text}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Totals — only from three days written; see CUMULATIVE_MIN_DAYS. */}
          {showCumulative && (
            <section aria-label={t("dashboard.cumulative.daysLabel")} className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-sand/70 px-4 py-3">
                <p className="text-xs text-ink/75">{t("dashboard.cumulative.daysLabel")}</p>
                <p className="stat-rise font-serif text-[26px] font-bold text-pine">{stats.totalDays}</p>
              </div>
              <div className="rounded-2xl bg-sand/70 px-4 py-3">
                <p className="text-xs text-ink/75">{t("dashboard.cumulative.charsLabel")}</p>
                {/* Explicit locale: this renders on the server. */}
                <p className="stat-rise font-serif text-[26px] font-bold text-pine" style={{ animationDelay: "120ms" }}>
                  {totalChars.toLocaleString("en-US")}
                </p>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

/** A section title with its "see all" link on the right. */
function SectionHead({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between px-1">
      <h2 className="font-serif text-lg font-bold text-pine">{title}</h2>
      <Link href={href} className="text-sm font-semibold text-moss-600 hover:text-pine">
        {link}
      </Link>
    </div>
  );
}
