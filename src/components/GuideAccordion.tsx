"use client";

import { useId, useState } from "react";
import { Card } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useT } from "@/contexts/locale";

/**
 * The How to Use guide items. Emoji live here (not in i18n) because they are
 * language-independent; only title/body are translated.
 */
/** Grouped (2026-12-03): one list of twelve read as a wall. Beginner help
 *  first, since that is what a newcomer opens this page for. */
const GUIDE_GROUPS: { group: string; items: { key: string; emoji: string }[] }[] = [
  {
    group: "write",
    items: [
      { key: "help", emoji: "🐾" },
      { key: "write", emoji: "✍️" },
      { key: "obie", emoji: "🐶" },
      { key: "calendar", emoji: "📅" },
    ],
  },
  {
    group: "learn",
    items: [
      { key: "correct", emoji: "🤖" },
      { key: "recheck", emoji: "🔁" },
      { key: "vocab", emoji: "📚" },
      { key: "lessons", emoji: "🎓" },
      { key: "report", emoji: "📊" },
    ],
  },
  {
    group: "together",
    items: [
      { key: "feed", emoji: "🌏" },
      { key: "social", emoji: "💬" },
      { key: "peer", emoji: "🖊" },
      { key: "tapTranslate", emoji: "👆" },
    ],
  },
];

export function GuideAccordion() {
  const t = useT();
  const baseId = useId();
  // Only one item open at a time; all closed initially.
  const [openKey, setOpenKey] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {GUIDE_GROUPS.map(({ group, items }) => (
        <section key={group} aria-labelledby={`${baseId}-${group}`}>
          <h2 id={`${baseId}-${group}`} className="mb-2 px-1 text-sm font-semibold text-moss-600">
            {t(`guide.group.${group}`)}
          </h2>
          <div className="space-y-2">
      {items.map(({ key, emoji }) => {
        const isOpen = openKey === key;
        const panelId = `${baseId}-${key}-panel`;
        const headerId = `${baseId}-${key}-header`;
        return (
          <Card key={key} className="overflow-hidden p-0">
            <h3>
              <button
                type="button"
                id={headerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenKey(isOpen ? null : key)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint text-lg">
                  {emoji}
                </span>
                <span className="min-w-0 flex-1 font-serif font-bold text-pine">
                  {t(`guide.${key}.title`)}
                </span>
                <Icon.arrow
                  className={`h-5 w-5 shrink-0 text-moss-600 transition-transform ${
                    isOpen ? "rotate-90" : ""
                  }`}
                />
              </button>
            </h3>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={headerId}
                className="border-t border-line px-5 pb-5 pt-4"
              >
                <p className="text-sm leading-relaxed text-ink/80">
                  {t(`guide.${key}.body`)}
                </p>
              </div>
            )}
          </Card>
        );
      })}
          </div>
        </section>
      ))}
    </div>
  );
}
