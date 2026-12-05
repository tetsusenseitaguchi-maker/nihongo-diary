"use client";

import { useEffect, useState } from "react";
import { Furigana } from "@/components/Furigana";
import { LivingObie } from "@/components/LivingObie";
import { ObieQuiz } from "@/components/ObieQuiz";
import { useT } from "@/contexts/locale";

/**
 * Something to do while the correction is on its way (it can take a while).
 *
 *  - Obie at work, with a line that moves through what is happening
 *    (reading → correcting → writing the explanation), so the wait reads as
 *    progress rather than a frozen button;
 *  - a small tip that changes every few seconds;
 *  - Obie's quiz on earlier words, for anyone who wants to use the time
 *    (renders nothing for a learner with no saved words yet).
 *
 * Goes away the moment the result starts to arrive. Nothing here touches
 * the correction itself or its counters.
 */
const STAGES = ["write.wait.reading", "write.wait.correcting", "write.wait.explaining"] as const;

/** Short tips — learning content in Japanese with readings, and an English gloss
 *  (kept English in every locale, like the Write-page tips). */
const TIPS: { jp: string; en: string }[] = [
  { jp: "「〜ました」は、きのうまでのことを言(い)う形(かたち)。", en: "〜ました is the polite past: things already done." },
  { jp: "「は」は話(はな)すテーマ、「が」は新(あたら)しい情報(じょうほう)。", en: "は marks the topic; が points at something new." },
  { jp: "「で」は、なにかをする場所(ばしょ)。「に」は、行(い)く先(さき)。", en: "で: where you do something. に: where you go." },
  { jp: "一文(いちぶん)でも、毎日(まいにち)書(か)けば30日(にち)で30文(ぶん)。", en: "One sentence a day is thirty sentences a month." },
  { jp: "まちがいは、上達(じょうたつ)の地図(ちず)。", en: "Mistakes are a map of what to learn next." },
  { jp: "「楽(たの)しい」→「楽(たの)しかった」。い形容詞(けいようし)の過去(かこ)。", en: "楽しい → 楽しかった: the past of an い-adjective." },
  { jp: "声(こえ)に出(だ)して読(よ)むと、覚(おぼ)えやすいよ。", en: "Reading out loud helps it stick." },
  { jp: "知(し)らない言葉(ことば)は「How do you say…」で調(しら)べられるよ。", en: "Look up a word with “How do you say…”." },
];

export function CorrectionWait({ startStage = 0 }: { startStage?: number }) {
  const t = useT();
  const [stage, setStage] = useState(startStage);
  const [tip, setTip] = useState(0);

  useEffect(() => {
    // Start on a random tip — in an effect, so the first render is stable.
    setTip(Math.floor(Math.random() * TIPS.length));
    const s = window.setInterval(() => setStage((n) => Math.min(n + 1, STAGES.length - 1)), 3500);
    const tp = window.setInterval(() => setTip((n) => (n + 1) % TIPS.length), 5000);
    return () => {
      window.clearInterval(s);
      window.clearInterval(tp);
    };
  }, []);

  return (
    <section aria-live="polite" className="guide-in mt-4 space-y-3 rounded-2xl border border-line bg-mint/30 p-4">
      <div className="flex items-center gap-3">
        {/* While the correction is written, Obie can be petted. */}
        <LivingObie className="h-14 w-14 shrink-0" act="wag" label={t("obie.pet")} />
        <div className="min-w-0">
          <p key={stage} className="tour-step-in text-sm font-bold text-pine">
            {t(STAGES[stage])}
            <span className="wait-dots" aria-hidden />
          </p>
          <p className="text-xs text-muted">{t("write.wait.meanwhile")}</p>
        </div>
      </div>
      <div key={tip} className="prompt-flip rounded-xl bg-paper px-3 py-2.5">
        <p className="text-[11px] font-semibold text-moss-600">💡 {t("write.wait.tip")}</p>
        <Furigana text={TIPS[tip].jp} className="font-jp text-[15px] text-ink" />
        <p className="mt-0.5 text-xs text-muted">{TIPS[tip].en}</p>
      </div>
      <ObieQuiz />
    </section>
  );
}
