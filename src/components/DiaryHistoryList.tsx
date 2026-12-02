"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { DeleteDiaryButton } from "@/components/DeleteDiaryButton";
import { DictationLink } from "@/components/DictationLink";
import { hasDictation } from "@/lib/dictation";
import { TagChips } from "@/components/TagChips";
import { useLocale, useT } from "@/contexts/locale";
import type { ReactNode } from "react";

/** Entries in order, split into runs of the same month ("YYYY-MM"). */
function groupByMonth<T extends { diary_date: string }>(rows: T[]): [string, T[]][] {
  const out: [string, T[]][] = [];
  for (const r of rows) {
    const k = r.diary_date.slice(0, 7);
    if (out.length && out[out.length - 1][0] === k) out[out.length - 1][1].push(r);
    else out.push([k, [r]]);
  }
  return out;
}

function monthTitle(monthKey: string, locale: string): string {
  return new Date(`${monthKey}-01T00:00:00Z`).toLocaleDateString(locale, { year: "numeric", month: "long", timeZone: "UTC" });
}

function AttachmentDot({ icon }: { icon: ReactNode }) {
  return (
    <span className="grid h-4 w-4 place-items-center rounded-full bg-mint text-pine">
      {icon}
    </span>
  );
}

interface Entry {
  id: string;
  diary_date: string;
  title: string | null;
  tags: string[];
  original_text: string;
  corrected_japanese: string | null;
  natural_japanese: string | null;
  seeking_peer_correction: boolean;
  level: string | null;
  correction_style: string | null;
  image_path: string | null;
  audio_path: string | null;
}

export function DiaryHistoryList({ initialEntries }: { initialEntries: Entry[] }) {
  const [entries, setEntries] = useState<Entry[]>(initialEntries);
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const t = useT();
  const { locale } = useLocale();

  const allTags = Array.from(new Set(entries.flatMap((e) => e.tags ?? [])));
  const displayed = filterTag
    ? entries.filter((e) => (e.tags ?? []).includes(filterTag))
    : entries;

  if (entries.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">{t("history.noEntries")}</p>;
  }

  return (
    <div className="space-y-4">
      {/* Tag filter bar */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pb-1">
          <button
            onClick={() => setFilterTag(null)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              !filterTag
                ? "bg-pine text-cream"
                : "border border-line bg-paper text-ink/70 hover:border-moss hover:text-pine"
            }`}
          >
            すべて
          </button>
          {allTags.map((t) => (
            <button
              key={t}
              onClick={() => setFilterTag(filterTag === t ? null : t)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                filterTag === t
                  ? "bg-pine text-cream"
                  : "border border-line bg-paper text-ink/70 hover:border-moss hover:text-pine"
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      )}
      {displayed.length === 0 && (
        <p className="py-6 text-center text-sm text-muted">
          #{filterTag} のタグが付いた日記はありません。
        </p>
      )}
      {/* Grouped by month, each month one list: date, the diary, its status
          on the right — the same row as "recent diaries" on the home screen. */}
      {groupByMonth(displayed).map(([monthKey, rows]) => (
        <section key={monthKey} aria-label={monthTitle(monthKey, locale)}>
          <h2 className="mb-1 px-1 pt-2 font-serif text-base font-bold text-pine">{monthTitle(monthKey, locale)}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
            {rows.map((entry) => {
              const d = new Date(entry.diary_date + "T00:00:00Z");
              return (
                <li key={entry.id} className="flex items-center gap-2 pr-2">
                  <Link href={`/diary/${entry.id}`} className="group flex min-w-0 flex-1 items-center gap-4 py-3 pl-4">
                    <span className="w-10 shrink-0 text-center leading-tight">
                      <span className="block font-serif text-xl font-bold text-pine">{d.getUTCDate()}</span>
                      <span className="text-[11px] text-muted">{d.toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" })}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      {entry.title && (
                        <span className="block truncate text-sm font-bold text-pine group-hover:underline">{entry.title}</span>
                      )}
                      <span className={`block truncate font-jp text-[15px] ${entry.title ? "text-ink/70" : "text-ink"} group-hover:text-pine`}>
                        {entry.original_text}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5">
                        {entry.seeking_peer_correction ? (
                          <span className="rounded-full bg-apricot/15 px-2 py-0.5 text-[11px] font-bold text-ink/80">
                            {t("diary.seekingCorrection")}
                          </span>
                        ) : entry.corrected_japanese == null ? (
                          <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold text-ink/75">
                            {t("dashboard.today.saved")}
                          </span>
                        ) : (
                          <span className="rounded-full bg-mint px-2 py-0.5 text-[11px] font-bold text-pine">
                            {t("dashboard.today.corrected")}
                          </span>
                        )}
                        {entry.level && <span className="text-[11px] text-muted">{entry.level}</span>}
                        {entry.image_path && <AttachmentDot icon={<Icon.camera className="h-2.5 w-2.5" />} />}
                        {entry.audio_path && <AttachmentDot icon={<Icon.mic className="h-2.5 w-2.5" />} />}
                        {(entry.tags ?? []).length > 0 && <TagChips tags={entry.tags ?? []} />}
                      </span>
                    </span>
                  </Link>

                  {/* Outside the Link, and for the same reason it is: an <a>
                      cannot contain another <a>. The "come back to it later"
                      way into dictation. */}
                  {hasDictation(entry.natural_japanese) && (
                    <div className="shrink-0">
                      <DictationLink diaryId={entry.id} variant="row" />
                    </div>
                  )}

                  {/* Delete — outside the Link so clicks don't navigate */}
                  <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                    <DeleteDiaryButton
                      iconOnly
                      diaryId={entry.id}
                      onDeleted={() => setEntries((prev) => prev.filter((e) => e.id !== entry.id))}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
