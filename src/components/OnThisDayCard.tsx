import Link from "next/link";
import { ObieFront } from "@/components/ObieFront";
import { Furigana } from "@/components/Furigana";

/**
 * A diary from exactly a week / month / … ago, on the home screen when one
 * exists (lib/on-this-day). Its headline and the start of the text, Obie
 * tilting his head at it, and a question in Japanese that turns reading it
 * back into practice: how would you write this now?
 */
export function OnThisDayCard({
  id,
  label,
  headline,
  snippet,
  readLabel,
}: {
  id: string;
  label: string;
  headline: string;
  snippet: string;
  readLabel: string;
}) {
  return (
    <section aria-label={label} className="quiz-card-in rounded-[var(--radius-card)] border border-line bg-paper p-5">
      <div className="flex items-start gap-3">
        <ObieFront crop="face" className="obie-act-tilt h-11 w-11 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-apricot">{label}</p>
          <Link href={`/diary/${id}`} className="mt-1 block font-jp text-base font-semibold text-ink hover:text-pine">
            {headline}
          </Link>
          {snippet && <p className="mt-1 line-clamp-2 font-jp text-sm leading-relaxed text-ink/65">{snippet}</p>}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-jp text-sm text-pine">
              <Furigana text="今(いま)なら、どう書(か)く？" />
            </p>
            <Link href={`/diary/${id}`} className="text-sm font-semibold text-moss-600 hover:text-pine">
              {readLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
