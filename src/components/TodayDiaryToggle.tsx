"use client";

import { useState } from "react";

/**
 * Today's diary on the home screen: its headline (title, or the first
 * sentence), and the full text on ruled lines only when tapped — the home
 * screen should not open on a wall of text.
 */
export function TodayDiaryToggle({ headline, text }: { headline: string; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-w-0 flex-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="group flex w-full items-start gap-2 text-left"
      >
        <span className="min-w-0 flex-1 font-serif text-xl font-bold leading-snug text-pine group-hover:underline">
          {headline}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={`mt-1.5 h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && <p className="quiz-q-in genkou-lines mt-2 font-jp text-[15px] text-ink">{text}</p>}
    </div>
  );
}
