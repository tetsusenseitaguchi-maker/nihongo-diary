/**
 * Light / dark screen, per device (2026-12-15). Like the sound setting it
 * lives in the browser, not on the profile: the same learner may want dark on
 * the phone at night and light on a laptop.
 *
 * THEME_BOOT_SCRIPT runs in <head> before the first paint and sets
 * <html data-theme="dark">, so a dark-mode learner never sees a white flash.
 * The colours themselves are the --color-* tokens, redefined for
 * [data-theme="dark"] in globals.css.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "nd:theme";

export const THEME_BOOT_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(THEME_KEY)})==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export function getTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function setTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // still applied to this page below
  }
  const root = document.documentElement;
  if (theme === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  // the browser bar / status bar colour follows the page
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0d1210" : "#0f3d2e");
}
