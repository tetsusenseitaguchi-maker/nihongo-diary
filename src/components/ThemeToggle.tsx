"use client";

import { useEffect, useState } from "react";
import { useT } from "@/contexts/locale";
import { getTheme, setTheme, type Theme } from "@/lib/theme";
import { haptic } from "@/lib/haptics";

/** Light or dark screen, per device (lib/theme.ts). */
export function ThemeToggle() {
  const t = useT();
  const [theme, setThemeState] = useState<Theme>("light");
  useEffect(() => setThemeState(getTheme()), []);

  function pick(next: Theme) {
    setThemeState(next);
    setTheme(next);
    haptic("tap");
  }

  return (
    <div role="radiogroup" aria-label={t("profile.theme.heading")} className="grid grid-cols-2 gap-2">
      {(["light", "dark"] as const).map((k) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={theme === k}
          onClick={() => pick(k)}
          className={`press-in flex items-center gap-3 rounded-xl border-[1.5px] p-2.5 text-left transition-colors ${
            theme === k ? "border-moss bg-mint/60" : "border-line bg-paper hover:border-moss/60"
          }`}
        >
          {/* a tiny screen in that theme */}
          <span
            aria-hidden
            className="grid h-10 w-8 shrink-0 content-start gap-1 rounded-md border p-1"
            style={k === "light" ? { background: "#fafafa", borderColor: "#e8e2d5" } : { background: "#121714", borderColor: "#2d3530" }}
          >
            <span className="block h-1.5 rounded-sm" style={{ background: k === "light" ? "#233d30" : "#cfe3d4" }} />
            <span className="block h-3 rounded-sm" style={{ background: k === "light" ? "#ffffff" : "#1c2320" }} />
            <span className="block h-1 w-4 rounded-sm" style={{ background: "#e0915c" }} />
          </span>
          <span className="text-sm font-semibold text-ink">{t(`profile.theme.${k}`)}</span>
        </button>
      ))}
    </div>
  );
}
