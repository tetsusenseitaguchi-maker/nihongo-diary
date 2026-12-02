"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { WEEKLY_GOAL_ANCHOR_ID } from "@/components/DailyRecapOverlay";
import { StreakFlame } from "@/components/StreakFlame";
import { useT } from "@/contexts/locale";

/**
 * 「今週は何日書くか」。ダッシュボードの「今日」のすぐ下の、今週7日の列。
 *
 * 7つの丸は今週書いた日（diary_date）。その下に、週目標の残り日数（主役）と
 * ストリーク（脇役）を1行で。週の始まりと各日の書いた/書いていないは
 * サーバー（dashboard/page.tsx）が数えて渡す。ここは描くだけ。
 *
 * ── なぜ週目標が大きく、ストリークが小さいのか ──────────────────
 * ストリークは1日休んだ瞬間に折れる。週目標は折れない — 火曜に休んでも
 * 木曜と金曜で取り返せる。実測では、アクティブな週883件のうち57.4%が
 * 「その週1日だけ」で、3日以上に届くのは28.3%しかない。毎日書くことを
 * 前提にした指標を主役に据えると、ほとんどの学習者にとって主役は
 * 「折れた数字」になる。だから並べて、大小を入れ替える。
 *
 * ストリークの値は読むだけ。lib/streak.ts にも layout.tsx のインライン
 * 複製にも触れていない。ここがしているのは stats.currentStreak を小さい
 * 文字で描くことだけ。
 *
 * ── 未設定は「行が無い」 ────────────────────────────────────
 * target が null なら数字を一切出さず、選択導線だけを出す。0/3 のような
 * 数字を勝手に見せない — 選ぶ行為そのものが約束なので、選んでいない人に
 * 達成率を突きつけると、約束していないことに対する未達を見せることになる。
 *
 * ── 目標は引き継ぐ ────────────────────────────────────────
 * 週が変わっても目標は失効しない。リセットされるのは達成日数だけで、
 * それは毎レンダリング diary_date から導出される — cron もバッチも状態
 * 遷移も無い。「毎週選び直す」案は見送った: 週1日の学習者が57.4%を占める
 * 以上、選び直しを必須にすると、その人たちはほぼ毎回選択画面を見ることに
 * なり、進捗カードにたどり着けない。
 *
 * ── 保存 ────────────────────────────────────────────────
 * ReviewTargetSelector と同じ。API ルートもサーバーアクションも作らず、
 * ブラウザから upsert して RLS が認可する（weekly_goals は本人のみ
 * select/insert/update/delete）。失敗したら表示を元に戻す — 書けなかった
 * 値が選ばれたまま残ると、画面が DB の持たない状態を映す。
 */

/** アプリが出す選択肢。DB の CHECK は 1..7 と広い（週2日を足す余地）。 */
const GOAL_OPTIONS = [3, 5, 7] as const;

export interface WeekDay {
  /** 曜日の1文字（学習者の言語で）。 */
  label: string;
  written: boolean;
  today: boolean;
}

export function WeeklyGoalCard({
  userId,
  initialTarget,
  daysThisWeek,
  currentStreak,
  week,
}: {
  userId: string;
  /** weekly_goals.target_days。行が無ければ null = 未設定。 */
  initialTarget: number | null;
  /** 今週の diary_date のユニーク数。サーバーで数え済み。 */
  daysThisWeek: number;
  /** 表示のみ。計算には一切関与しない。 */
  currentStreak: number;
  /** 今週の7日、週の始まりから。 */
  week: WeekDay[];
}) {
  const t = useT();
  const [target, setTarget] = useState<number | null>(initialTarget);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function pick(next: number) {
    if (status === "saving") return;
    const previous = target;
    setTarget(next);
    setEditing(false);
    setStatus("saving");

    const supabase = createClient();
    const { error } = await supabase.from("weekly_goals").upsert(
      { user_id: userId, target_days: next, updated_at: new Date().toISOString() },
      { onConflict: "user_id" },
    );

    if (error) {
      setTarget(previous);
      setStatus("error");
      return;
    }
    setStatus("idle");
  }

  const remaining = target ? Math.max(0, target - daysThisWeek) : 0;

  const chooser = (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("weeklyGoal.chooseAria")}>
      <span className="text-sm text-ink/75">{t("dashboard.week.setGoal")}</span>
      {GOAL_OPTIONS.map((n) => (
        <button
          key={n}
          type="button"
          disabled={status === "saving"}
          onClick={() => pick(n)}
          className={`press-in rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            n === target
              ? "bg-pine text-cream"
              : "border border-line bg-paper text-ink/75 hover:border-moss hover:text-pine"
          }`}
        >
          {n === 7 ? t("weeklyGoal.everyDay") : t("weeklyGoal.nDays", { n })}
        </button>
      ))}
    </div>
  );

  return (
    <section id={WEEKLY_GOAL_ANCHOR_ID} aria-label={t("dashboard.week.title")} className="px-1">
      {/* The week, one column a day. A written day is a filled dot with a
          tick (popping in one after another), today is ringed, the rest are a
          dashed outline — days still open, not days missed. */}
      <ol className="grid grid-cols-7 gap-1">
        {week.map((d, i) => (
          <li key={i} className="flex flex-col items-center gap-1.5">
            <span className={`text-xs ${d.today ? "font-bold text-pine" : "text-muted"}`}>{d.label}</span>
            <span
              className={`grid h-8 w-8 place-items-center rounded-full border-2 ${
                d.written
                  ? `goal-dot-in ${d.today ? "border-pine bg-pine" : "border-moss bg-moss"}`
                  : d.today
                    ? "border-pine bg-paper"
                    : "border-dashed border-line"
              }`}
              style={d.written ? { animationDelay: `${120 + i * 70}ms` } : undefined}
            >
              {d.written && (
                <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--color-cream)" }}>
                  <path d="M5 12.5l4.5 4L19 7" />
                </svg>
              )}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {currentStreak > 0 ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-pine">
            <StreakFlame className="h-5 w-5 shrink-0" />
            {t("dashboard.week.streak", { n: currentStreak })}
          </span>
        ) : (
          <span />
        )}
        {target === null || editing ? null : (
          <span className="flex items-center gap-2 text-sm text-ink/75">
            {remaining === 0
              ? t("dashboard.week.goalMet")
              : remaining === 1
                ? t("dashboard.week.toGoalOne")
                : t("dashboard.week.toGoal", { n: remaining })}
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-xs font-semibold text-moss-600 hover:text-pine"
            >
              {t("weeklyGoal.change")}
            </button>
          </span>
        )}
      </div>
      {(target === null || editing) && <div className="mt-3">{chooser}</div>}
      {status === "error" && (
        <p className="mt-2 text-xs font-semibold text-red-600">{t("weeklyGoal.saveError")}</p>
      )}
    </section>
  );
}
