"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * The Android back button, done the way Android users expect.
 *
 * Without this the app closed on the first press, from any screen (reported
 * by a tester). Now, in order:
 *   1. an open sheet or dialog closes (it is sent Escape, which they all handle);
 *   2. otherwise the app goes back one screen;
 *   3. on a screen with nothing behind it, it goes to Home;
 *   4. on Home itself, the app is sent to the background (not closed), the way
 *      most Android apps behave.
 *
 * Android app only (Capacitor on Android); does nothing on the web or iOS.
 * Needs @capacitor/app in the native build.
 */
const ROOTS = new Set(["/dashboard", "/", "/login", "/signup"]);

export function AndroidBackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  useEffect(() => {
    const cap = (window as unknown as { Capacitor?: { getPlatform?: () => string; isNativePlatform?: () => boolean } }).Capacitor;
    if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== "android") return;
    let remove: (() => void) | undefined;
    let cancelled = false;
    import("@capacitor/app")
      .then(({ App }) =>
        App.addListener("backButton", ({ canGoBack }) => {
          const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
          if (dialog) {
            const esc = new KeyboardEvent("keydown", { key: "Escape", bubbles: true });
            dialog.dispatchEvent(esc);
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
            return;
          }
          const path = pathRef.current ?? "/";
          if (canGoBack && window.history.length > 1) {
            window.history.back();
          } else if (!ROOTS.has(path)) {
            router.replace("/dashboard");
          } else {
            App.minimizeApp();
          }
        }),
      )
      .then((handle) => {
        if (cancelled) handle.remove();
        else remove = () => handle.remove();
      })
      .catch(() => {
        /* plugin missing in an older build: Android's default stays */
      });
    return () => {
      cancelled = true;
      remove?.();
    };
  }, [router]);

  return null;
}
