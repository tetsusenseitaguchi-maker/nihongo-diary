"use client";

import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

/**
 * Small vibrations at the moments that matter — a tap on Obie or your
 * avatar, a diary saved, a gift opening — the way Duolingo answers your
 * finger. Kept rare on purpose: a buzz on every button stops meaning anything.
 *
 *   tap      a light tick (petting Obie, tapping your avatar, a bottom tab,
 *            a word tapped to translate or picked to correct, a word saved)
 *   pop      a firmer knock (a gift box shaking open)
 *   success  the "done!" pattern (a diary saved, a common or rare gift,
 *            a correction sent to someone)
 *   special  a strong one (a special gift)
 *
 * In the iOS / Android apps this goes through the native Haptics plugin
 * (@capacitor/haptics). An app build made before the plugin was added has no
 * native side, so it falls back to the browser's vibrate() — which Android
 * Chrome supports and iOS ignores. On / off is per device, in localStorage,
 * and on by default (profile → Sound & vibration).
 */

export type HapticKind = "tap" | "pop" | "success" | "special";

const KEY = "nihongo-diary-haptics";

export function isHapticsOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setHapticsOn(on: boolean): void {
  try {
    if (on) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, "off");
  } catch {
    /* private mode: keep the default */
  }
}

const PATTERN: Record<HapticKind, number | number[]> = {
  tap: 8,
  pop: 18,
  success: [14, 70, 26],
  special: [20, 60, 20, 60, 40],
};

function vibrate(kind: HapticKind) {
  try {
    navigator.vibrate?.(PATTERN[kind]);
  } catch {
    /* not supported */
  }
}

export function haptic(kind: HapticKind): void {
  if (typeof window === "undefined" || !isHapticsOn()) return;
  const native = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
  if (!native) {
    vibrate(kind);
    return;
  }
  const p =
    kind === "tap"
      ? Haptics.impact({ style: ImpactStyle.Light })
      : kind === "pop"
        ? Haptics.impact({ style: ImpactStyle.Medium })
        : kind === "success"
          ? Haptics.notification({ type: NotificationType.Success })
          : Haptics.impact({ style: ImpactStyle.Heavy });
  // An older app build without the plugin rejects ("not implemented"): fall back.
  p.catch(() => vibrate(kind));
}
