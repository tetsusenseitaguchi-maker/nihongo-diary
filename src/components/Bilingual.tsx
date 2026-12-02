import { Furigana } from "@/components/Furigana";

/**
 * Shows a Japanese line (with furigana) and a small English line under it.
 * Use for learner-facing UI text so beginners can read AND understand it.
 */
export function Bilingual({
  jp,
  en,
  className = "",
  jpClassName = "",
  enClassName = "",
}: {
  jp: string;
  en?: string;
  className?: string;
  jpClassName?: string;
  enClassName?: string;
}) {
  // In a Japanese interface the "translation" line is the same sentence
  // again without readings; showing it twice is just noise.
  const plain = (s: string) => s.replace(/[（(][ぁ-んァ-ヶー]+[）)]/g, "").replace(/\s/g, "");
  const showEn = !!en && plain(en) !== plain(jp);
  return (
    <span className={`block ${className}`}>
      <Furigana text={jp} className={`font-jp ${jpClassName}`} />
      {showEn && <span className={`mt-0.5 block text-xs text-muted ${enClassName}`}>{en}</span>}
    </span>
  );
}
