"use client";

import { useState } from "react";
import { useT } from "@/contexts/locale";
import { Furigana } from "@/components/Furigana";
import { coreImageFor } from "@/lib/core-images";

/**
 * 今日のコアイメージ on the dashboard: the day's grammar idea as a picture
 * and one line; tap for what it means and two sentences that use it.
 * The card for the day follows the learner's own date (todayStr).
 */
export function CoreImageCard({ todayStr }: { todayStr: string }) {
  const t = useT();
  const c = coreImageFor(todayStr);
  const [open, setOpen] = useState(false);
  return (
    <section aria-label={t("core.title")} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <span
          className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sand/60 text-center font-jp font-bold leading-none text-pine ${
            [...c.head].length <= 1 ? "text-[30px]" : [...c.head].length === 2 ? "text-[22px]" : "text-[15px]"
          }`}
        >
          {c.head}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted">{t("core.title")}</span>
          <span className="block font-jp text-lg font-bold text-pine">{c.image}</span>
          <span className="block text-xs text-ink/75">{c.core}</span>
        </span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={`h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="core-open grid gap-3 border-t border-line px-4 pb-4 pt-3">
          <svg viewBox="0 0 160 90" className="mx-auto h-auto w-full max-w-[260px]" aria-hidden dangerouslySetInnerHTML={{ __html: c.svg }} />
          <p className="text-sm leading-relaxed text-ink/85">{c.body}</p>
          <ul className="grid gap-2">
            {c.examples.map((e) => (
              <li key={e.jp} className="rounded-2xl bg-mint/50 px-3 py-2">
                <span className="block font-jp text-[15px] text-ink">
                  <Furigana text={e.jp} />
                </span>
                <span className="block text-xs text-muted">{e.en}</span>
              </li>
            ))}
          </ul>
          {c.video && (
            <a href={c.video} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-moss-600 hover:text-pine">
              {t("core.watch")}
            </a>
          )}
        </div>
      )}
    </section>
  );
}
