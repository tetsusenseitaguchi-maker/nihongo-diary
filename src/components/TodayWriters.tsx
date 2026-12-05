"use client";

import Link from "next/link";
import { LivingAvatar } from "@/components/LivingAvatar";
import type { AvatarConfig } from "@/lib/avatar";

export type TodayWriter = { id: string; username: string | null; name: string; avatar: AvatarConfig; isMe: boolean };

/**
 * The top of the feed: everyone who has written a (public) diary today and
 * has an avatar, standing in a row on a strip of ground — so "other people are
 * writing today too" is something you see, not a number. They look around,
 * blink, now and then wave or stretch, out of step with each other. Tap one
 * to go to their profile. Scrolls sideways when there are many.
 */
export function TodayWriters({ writers, title, youLabel }: { writers: TodayWriter[]; title: string; youLabel: string }) {
  if (writers.length === 0) return null;
  return (
    <section aria-label={title} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper">
      <p className="px-4 pt-3 text-sm font-semibold text-pine">
        {title}
        <span className="ml-1.5 rounded-full bg-mint px-1.5 py-0.5 text-[11px] font-bold text-pine">{writers.length}</span>
      </p>
      <div className="relative">
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-7 bg-mint/50" />
        <ul className="relative flex overflow-x-auto px-2 pb-1 pt-1 [scrollbar-width:none]">
          {writers.map((w) => (
            <li key={w.id} className="shrink-0">
              <Link
                href={w.username ? `/profile/${w.username}` : "#"}
                className="group flex w-[3.9rem] flex-col items-center"
                aria-label={w.isMe ? youLabel : w.name}
              >
                <LivingAvatar avatar={w.avatar} className="h-[6.4rem] w-[4.4rem]" idle interactive={false} />
                <span className="relative -mt-0.5 mb-1.5 max-w-full truncate rounded-full bg-paper/90 px-1.5 text-[11px] font-semibold text-ink/80 group-hover:text-pine">
                  {w.isMe ? youLabel : w.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
