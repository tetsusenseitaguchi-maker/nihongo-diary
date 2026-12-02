"use client";

import { useState } from "react";
import { useT } from "@/contexts/locale";
import { ObieQuiz } from "@/components/ObieQuiz";

/**
 * "Obie's quiz" on the dashboard once today is written: a button that opens
 * the same quiz the save screens show, right below it. The quiz leaves out
 * today's diary, as it does there.
 */
export function DashboardQuizButton({ todayId, className = "" }: { todayId: string; className?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  if (open) {
    return (
      <div className="basis-full">
        <ObieQuiz excludeDiaryId={todayId} />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={`press-in flex h-12 items-center justify-center rounded-full border-[1.5px] border-moss/40 px-5 font-bold text-pine transition-colors hover:border-moss hover:bg-mint/40 ${className}`}
    >
      {t("quiz.title")}
    </button>
  );
}
