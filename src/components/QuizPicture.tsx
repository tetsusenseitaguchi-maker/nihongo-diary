import { QUIZ_ART } from "@/lib/quiz-art";

/** One of the quiz pictures (lib/quiz-art.ts). Decorative unless `label` is given. */
export function QuizPicture({ art, className = "", label }: { art: string; className?: string; label?: string }) {
  const a = QUIZ_ART[art];
  if (!a) return null;
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: a.svg }}
    />
  );
}
