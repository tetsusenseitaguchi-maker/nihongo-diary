"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTour } from "@/contexts/tour";
import { mobileNavItems } from "@/lib/mock-data";

/**
 * Bottom-nav slide between tabs, via the View Transitions API.
 *
 * All five tabs. Usually what slides in is (app)/loading.tsx's spinner rather
 * than the page — every tab is dynamic, so the spinner is the first thing
 * committed. That was the open question when this started on /history alone;
 * to withdraw the feature, empty this set and every tab is a plain <Link>
 * again.
 */
const ANIMATED_TABS = new Set(["/dashboard", "/feed", "/write", "/history", "/support"]);

/**
 * Which way the slide goes: from the tab's position in the nav, so the motion
 * matches where the tab sits under the thumb. A tab to the right comes in from
 * the right; a tab to the left comes in from the left.
 *
 * The current tab is found with BottomNav's own "active" rule, so a page under
 * a tab (/history/…) counts as that tab. A page under none of them (/diary/…,
 * /profile) has no position, and goes forward — the slide as it always was.
 */
function slideDirection(pathname: string, href: string): "forward" | "back" {
  const position = (match: (tab: string) => boolean) =>
    mobileNavItems.findIndex((item) => match(item.href));
  const from = position(
    (tab) => pathname === tab || (tab !== "/dashboard" && pathname.startsWith(tab)),
  );
  const to = position((tab) => tab === href);
  return from !== -1 && to !== -1 && to < from ? "back" : "forward";
}

let transitionGeneration = 0;

function clearTransitionAttrs() {
  const root = document.documentElement;
  delete root.dataset.vt;
  delete root.dataset.vtDir;
}

/** Longest the screen may stay frozen waiting for the new page to commit. */
const COMMIT_TIMEOUT_MS = 1000;

/**
 * Returns an onClick for the bottom nav's <Link>s.
 *
 * ⚠️ The bottom nav is the only way around the app on a phone, so every path
 * through this ends in a navigation. The <Link> is kept, not replaced: when
 * this returns without calling preventDefault the Link navigates exactly as it
 * did before, prefetch included (middleware's write_opened depends on that
 * prefetch behaving the same). preventDefault is called only once the
 * transition is about to start, and any throw after that falls back to a
 * plain router.push.
 *
 * Falls through to the plain Link when:
 *   · the tab is not in ANIMATED_TABS
 *   · it is not a plain left click (cmd/ctrl-click opens a new tab)
 *   · the target is the current pathname — nothing to animate
 *   · the tour is running — its mask is part of the page snapshot and would
 *     slide away with it
 *   · prefers-reduced-motion — no snapshot, no frozen frame, nothing. The CSS
 *     in globals.css guards the same case a second time: the global `*` guard
 *     cannot reach ::view-transition-* pseudo-elements at all.
 *   · the browser has no startViewTransition (iOS 17 and below)
 */
export function useTabTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const { isActive: tourActive } = useTour();
  const resolveRef = useRef<(() => void) | null>(null);

  // The new page has been committed (with loading.tsx, usually its spinner):
  // let the browser take the "after" snapshot. A layout effect, so the DOM is
  // in place before the transition captures it.
  useLayoutEffect(() => {
    resolveRef.current?.();
    resolveRef.current = null;
  }, [pathname]);

  return useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      let prevented = false;
      // Pushed at most once, from whichever comes first: the transition's
      // update callback, the timeout below in case the callback is never
      // invoked, or the catch. A tap that does nothing is the one outcome not
      // allowed.
      let pushed = false;
      const push = () => {
        if (pushed) return;
        pushed = true;
        router.push(href);
      };

      try {
        if (!ANIMATED_TABS.has(href)) return;
        if (e.defaultPrevented || e.button !== 0) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (href === pathname) return;
        if (tourActive) return;
        if (typeof document.startViewTransition !== "function") return;
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

        e.preventDefault();
        prevented = true;

        const root = document.documentElement;
        root.dataset.vt = "tab";
        root.dataset.vtDir = slideDirection(pathname, href);
        // A second tap mid-slide starts a new transition, and the first one's
        // cleanup lands after it. Only the latest may clear the attributes,
        // or the second slide would lose its direction halfway in.
        const generation = ++transitionGeneration;

        let finish: () => void = () => {};
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          push();
          finish();
        }, COMMIT_TIMEOUT_MS);

        const transition = document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              finish = () => {
                clearTimeout(timer);
                resolveRef.current = null;
                resolve();
              };
              // Already gave up waiting: the page may have committed before
              // this ran, and no pathname change is coming to resolve it.
              if (timedOut) return finish();
              resolveRef.current = finish;
              try {
                push();
              } catch {
                finish();
              }
            }),
        );
        transition.updateCallbackDone.catch(() => {});
        transition.finished
          .catch(() => {})
          .finally(() => {
            if (generation === transitionGeneration) clearTransitionAttrs();
          });
      } catch {
        clearTransitionAttrs();
        if (prevented) push();
      }
    },
    [pathname, router, tourActive],
  );
}
