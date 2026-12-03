"use client";

import { useEffect, useState } from "react";
import { useT } from "@/contexts/locale";

/**
 * A one-time bubble beside Obie on the home screen: "Tap Obie to dress him
 * up". Shown once per device (the first visit after the wardrobe exists),
 * gone after a few seconds or on tap. The tap itself goes to the wardrobe
 * because Obie is a link (see dashboard/page.tsx).
 */
const KEY = "nihongo-diary-wardrobe-hint";

export function WardrobeHint() {
  const t = useT();
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (window.localStorage.getItem(KEY)) return;
      window.localStorage.setItem(KEY, "1");
    } catch {
      return;
    }
    setShow(true);
    const id = window.setTimeout(() => setShow(false), 7000);
    return () => window.clearTimeout(id);
  }, []);
  if (!show) return null;
  return (
    <span
      role="status"
      className="nudge-in pointer-events-none absolute -top-9 right-0 z-10 whitespace-nowrap rounded-2xl rounded-br-sm bg-paper px-3 py-1.5 text-xs font-semibold text-pine shadow-lift"
    >
      👕 {t("wardrobe.hintTap")}
    </span>
  );
}
