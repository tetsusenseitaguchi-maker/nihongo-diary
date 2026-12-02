"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useRipple } from "@/lib/useRipple";

/* ----------------------------- Button ----------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantClass: Record<ButtonVariant, string> = {
  primary:
    "gloss-btn text-cream hover:shadow-lift hover:brightness-105 active:brightness-95",
  secondary:
    "gloss bg-paper text-pine border border-line hover:border-moss hover:bg-mint/40 shadow-card",
  ghost: "text-pine hover:bg-mint/60",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-base",
};

interface ButtonBase {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  onPointerDown,
  ...rest
}: ButtonBase & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { ref, onPointerDown: ripple } = useRipple<HTMLButtonElement>();
  return (
    <button
      ref={ref}
      onPointerDown={(e) => {
        ripple(e);
        onPointerDown?.(e);
      }}
      className={`ripple-container press-in inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-60 ${variantClass[variant]} ${sizeClass[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonBase & { href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { ref, onPointerDown } = useRipple<HTMLAnchorElement>();
  return (
    <Link
      href={href}
      ref={ref}
      onPointerDown={onPointerDown}
      className={`ripple-container press-in inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all ${variantClass[variant]} ${sizeClass[size]} ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

/* ------------------------------ Card ------------------------------ */

type CardAccent = "pine" | "apricot" | "none";

export function Card({
  className = "",
  accent = "pine",
  id,
  tour,
  children,
}: {
  className?: string;
  accent?: CardAccent;
  /** Optional anchor. Added so DailyRecapOverlay can scroll the weekly goal
   *  card into view; every other caller omits it and is unaffected. */
  id?: string;
  /** Optional data-tour anchor for the guided tour (lib/tour/steps.ts). */
  tour?: string;
  children: ReactNode;
}) {
  const accentClass =
    accent === "pine"
      ? "border-l-2 border-l-pine/60"
      : accent === "apricot"
        ? "border-l-2 border-l-apricot/60"
        : "";
  return (
    <div
      id={id}
      data-tour={tour}
      className={`rounded-[var(--radius-card)] border border-line bg-paper shadow-card ${accentClass} ${className}`}
    >
      {children}
    </div>
  );
}

/* ------------------------------ Badge ----------------------------- */

export function Badge({
  children,
  tone = "moss",
  className = "",
}: {
  children: ReactNode;
  tone?: "moss" | "sand" | "apricot";
  className?: string;
}) {
  const tones = {
    moss: "bg-mint text-pine",
    sand: "bg-sand text-ink/70",
    apricot: "bg-apricot/15 text-apricot",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/* --------------------------- SectionLabel ------------------------- */

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center text-sm font-semibold text-moss-600">
      {children}
    </span>
  );
}
