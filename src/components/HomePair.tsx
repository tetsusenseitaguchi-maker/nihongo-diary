"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DashboardObie } from "@/components/DashboardObie";
import { LivingAvatar, type AvatarAct } from "@/components/LivingAvatar";
import type { Act } from "@/components/LivingObie";
import type { AvatarConfig } from "@/lib/avatar";
import { obiePoseFor, type ObieMood } from "@/lib/obie-mood";

/**
 * You and Obie on the home card — together, not just side by side. Every so
 * often (14–24 s, only while the card is on screen and the tab is visible)
 * one small shared moment:
 *
 *   look      you turn to Obie; he perks up and looks back
 *   pet       you reach over and pet him; he melts into it
 *   together  you both hop
 *
 * On days Obie is drawn side-on (a still pose, DashboardObie) only "look"
 * happens — he can't answer. Each still lives its own idle life in between.
 * Tapping Obie still opens his wardrobe; tapping you, you wave.
 */
export function HomePair({
  avatar,
  mood,
  todayStr,
  avatarLabel,
  wardrobeLabel,
  obieExtras,
  className = "",
  avatarClass,
  onDark = false,
}: {
  avatar: AvatarConfig | null;
  mood: ObieMood;
  todayStr: string;
  avatarLabel: string;
  wardrobeLabel: string;
  /** The badge and hint that sit on Obie's link. */
  obieExtras?: ReactNode;
  className?: string;
  avatarClass: string;
  /** On the dark green card: a soft light rim keeps the avatar readable. */
  onDark?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [meCue, setMeCue] = useState<{ act: AvatarAct; n: number }>({ act: "rest", n: 0 });
  const [obieCue, setObieCue] = useState<{ act: Act; n: number }>({ act: "rest", n: 0 });
  const front = obiePoseFor(mood, todayStr).angle === "front";

  // Your face follows the day: smiling once today's diary is written; a bit
  // sleepy from 9 pm if it isn't yet. The hour is read on the device.
  const wroteToday = mood === "wrote" || mood === "wroteStreak" || mood === "goalMet";
  const [late, setLate] = useState(false);
  useEffect(() => {
    const check = () => setLate(new Date().getHours() >= 21);
    check();
    const t = window.setInterval(check, 60_000);
    return () => window.clearInterval(t);
  }, []);
  const face: "happy" | "sleepy" | undefined = wroteToday ? "happy" : late ? "sleepy" : undefined;

  useEffect(() => {
    if (!avatar) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    if (box.current) io.observe(box.current);
    const timers: number[] = [];
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    const moments = front ? ["look", "pet", "look", "together", "pet"] : ["look"];
    let k = Math.floor(Math.random() * moments.length);
    const next = () => {
      if (onScreen && document.visibilityState === "visible") {
        const m = moments[k++ % moments.length];
        if (m === "look") {
          setMeCue((c) => ({ act: "lookobie", n: c.n + 1 }));
          if (front) later(450, () => setObieCue((c) => ({ act: "perk", n: c.n + 1 })));
        } else if (m === "pet") {
          setMeCue((c) => ({ act: "pet", n: c.n + 1 }));
          later(700, () => setObieCue((c) => ({ act: "pet", n: c.n + 1 })));
        } else {
          setMeCue((c) => ({ act: "hop", n: c.n + 1 }));
          setObieCue((c) => ({ act: "cheer", n: c.n + 1 }));
        }
      }
      later(14000 + Math.random() * 10000, next);
    };
    later(6000 + Math.random() * 4000, next);
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [avatar, front]);

  return (
    <div ref={box} className={`flex shrink-0 items-end ${className}`}>
      {/* You, standing beside Obie — he stays the bigger, main one. */}
      {avatar && (
        <LivingAvatar avatar={avatar} className={`${avatarClass} ${onDark ? "av-on-dark" : ""}`} idle cue={meCue} label={avatarLabel} mood={face} />
      )}
      <Link href="/stamps#wardrobe" aria-label={wardrobeLabel} title={wardrobeLabel} className="press-in relative block shrink-0">
        <DashboardObie mood={mood} todayStr={todayStr} cue={obieCue} />
        {obieExtras}
      </Link>
    </div>
  );
}
