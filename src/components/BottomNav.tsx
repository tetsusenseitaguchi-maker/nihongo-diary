"use client";

import { useEffect, useRef } from "react";
import { haptic } from "@/lib/haptics";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { renderIcon } from "@/components/icons";
import { mobileNavItems } from "@/lib/mock-data";
import { tourAnchor } from "@/lib/tour/steps";
import { useT } from "@/contexts/locale";
import { useTabTransition } from "@/lib/useTabTransition";

/** Map English mobile nav labels to i18n keys. */
const MOB_KEYS: Record<string, string> = {
  Home: "nav.home",
  Feed: "nav.feed",
  Write: "nav.write",
  History: "nav.history",
  Support: "nav.support",
};

export function BottomNav() {
  const pathname = usePathname();
  // The icon of a tab that has just become active hops once. Not on first
  // paint: the nav lives in the layout, so this only turns true after the
  // first route change.
  const navigated = useRef(false);
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname !== firstPath.current) navigated.current = true;
  }, [pathname]);
  const hop = navigated.current || pathname !== firstPath.current;
  const t = useT();
  const onTabClick = useTabTransition();

  return (
    <nav className="vt-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur lg:hidden">
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {mobileNavItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const isWrite = item.label === "Write";
          const label = MOB_KEYS[item.label] ? t(MOB_KEYS[item.label]) : item.label;
          if (isWrite) {
            return (
              <li key={item.label} className="flex items-end pb-2">
                <Link
                  href={item.href}
                  onClick={(e) => { haptic("tap"); onTabClick(e, item.href); }}
                  data-tour={tourAnchor(item.href)}
                  aria-label={label}
                  className="grid h-12 w-12 -translate-y-2 place-items-center rounded-2xl bg-pine text-cream shadow-lift"
                >
                  {renderIcon(item.icon, "h-6 w-6")}
                </Link>
              </li>
            );
          }
          return (
            <li key={item.label} className="flex-1">
              <Link
                href={item.href}
                onClick={(e) => { haptic("tap"); onTabClick(e, item.href); }}
                data-tour={tourAnchor(item.href)}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                  active ? "text-pine" : "text-muted"
                }`}
              >
                <span key={active ? "on" : "off"} className={`inline-block ${active && hop ? "nav-hop" : ""}`}>
                  {renderIcon(item.icon, "h-5 w-5")}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
