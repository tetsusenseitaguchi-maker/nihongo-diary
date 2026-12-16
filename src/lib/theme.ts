/**
 * Light / dark screen, per device (2026-12-15). Like the sound setting it
 * lives in the browser, not on the profile: the same learner may want dark on
 * the phone at night and light on a laptop.
 *
 * The choice is kept in a cookie (and a localStorage copy). The root layout
 * reads the cookie and renders <html data-theme="dark"> on the server — an
 * attribute only a script had set was lost when the app was reopened on iOS
 * (2026-12-17, Jamie: "light again, while saying dark is active"), because
 * React can re-create <html> from its own props. THEME_BOOT_SCRIPT still runs
 * in <head> before the first paint, as a back-up, and copies a choice saved
 * only in localStorage (before the cookie existed) into the cookie.
 * The colours themselves are the --color-* tokens, redefined for
 * [data-theme="dark"] in globals.css.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "nd:theme";
export const THEME_COOKIE = "nd_theme";
const MAX_AGE = 60 * 60 * 24 * 400;

export const THEME_BOOT_SCRIPT = `try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([^;]+)/);var v=m?m[1]:localStorage.getItem(${JSON.stringify(THEME_KEY)});if(v&&!m)document.cookie="${THEME_COOKIE}="+v+"; path=/; max-age=${MAX_AGE}; samesite=lax";if(v==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export function getTheme(): Theme {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${THEME_COOKIE}=([^;]+)`));
    return (m ? m[1] : localStorage.getItem(THEME_KEY)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function setTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // the cookie below is the one that counts
  }
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${MAX_AGE}; samesite=lax`;
  const root = document.documentElement;
  if (theme === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  // the browser bar / status bar colour follows the page
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0d1210" : "#0f3d2e");
}
