"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { REACTIONS } from "@/lib/activity";
import { useT } from "@/contexts/locale";
import { PoppingEmoji, useReactionPop } from "@/components/ReactionPop";

export function ReactionBar({
  activityId,
  initialCounts,
  initialMine,
  compact = false,
}: {
  activityId: string;
  initialCounts: Record<string, number>;
  initialMine: string[];
  /** Emoji and count only (the label goes to title / aria-label) — the feed. */
  compact?: boolean;
}) {
  const [counts, setCounts] = useState<Record<string, number>>(initialCounts);
  const [mine, setMine] = useState<string[]>(initialMine);
  const [busy, setBusy] = useState<string | null>(null);
  const [pop, firePop] = useReactionPop();
  const t = useT();
  // The label in the learner's language; the English one if a key is missing.
  const label = (r: { type: string; label: string }) => {
    const s = t(`reaction.${r.type}`);
    return s === `reaction.${r.type}` ? r.label : s;
  };

  async function toggle(type: string) {
    if (busy) return;
    setBusy(type);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(null);
      return;
    }
    const has = mine.includes(type);
    // optimistic
    setMine((p) => (has ? p.filter((t) => t !== type) : [...p, type]));
    setCounts((p) => ({ ...p, [type]: Math.max(0, (p[type] ?? 0) + (has ? -1 : 1)) }));

    if (has) {
      await supabase
        .from("reactions")
        .delete()
        .eq("user_id", user.id)
        .eq("activity_id", activityId)
        .eq("reaction_type", type);
    } else {
      await supabase
        .from("reactions")
        .insert({ user_id: user.id, activity_id: activityId, reaction_type: type });
    }
    setBusy(null);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {REACTIONS.map((r) => {
        const active = mine.includes(r.type);
        const count = counts[r.type] ?? 0;
        return (
          <button
            key={r.type}
            onClick={() => {
              if (!active) firePop(r.type);
              toggle(r.type);
            }}
            disabled={busy === r.type}
            aria-label={compact ? label(r) : undefined}
            aria-pressed={active}
            title={compact ? label(r) : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border text-xs font-semibold transition-colors ${compact ? "h-8 px-2.5" : "px-3 py-1.5"} ${
              active
                ? "border-moss/50 bg-mint text-pine"
                : "border-line bg-paper text-ink/70 hover:border-moss/40 hover:bg-mint/40"
            }`}
          >
            <PoppingEmoji emoji={r.emoji} popKey={pop?.type === r.type ? pop.n : null} />
            {!compact && label(r)}
            {count > 0 && (
              <span key={count} className={`${active ? "text-moss-600" : "text-muted"} ${pop?.type === r.type ? "react-count" : ""}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
