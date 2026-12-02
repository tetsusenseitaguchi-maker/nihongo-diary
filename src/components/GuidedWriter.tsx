"use client";

import { useState } from "react";
import { Furigana } from "@/components/Furigana";
import { ObiePhoto } from "@/components/ObiePhoto";
import { useT } from "@/contexts/locale";
import { playPop } from "@/lib/sfx";
import { CHUNKS, GUIDE_STEPS, buildSentence, type GuideStep, type Picks } from "@/lib/guide-chunks";

/**
 * "Write with Obie": for someone who can read kana but does not know how to
 * start a sentence. Obie asks one thing at a time — いつ？ だれと？ どこで？
 * なにをした？ どうだった？ — and every tap adds a car to a little train,
 * the same picture as the word-order hint (TrainDiagram), so the learner
 * watches Japanese word order build itself. At the end the sentence goes
 * into the diary at the cursor (readings stripped, as with the starters).
 *
 * Everything is optional except "what did you do", and that one can be typed
 * freely. Nothing here talks to the server.
 */

const CAR_TINT: Record<GuideStep, string> = {
  when: "bg-tint-green",
  who: "bg-tint-sage",
  where: "bg-tint-blue",
  what: "bg-tint-sand border-apricot/60",
  feel: "bg-mint",
};

const plain = (s: string) => s.replace(/[（(][ぁ-んァ-ヶー]+[）)]/g, "");

export function GuidedWriter({
  onInsert,
  onClose,
}: {
  onInsert: (text: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Picks>({});
  const [own, setOwn] = useState("");
  const [round, setRound] = useState(0);
  const finished = step >= GUIDE_STEPS.length;
  const current = GUIDE_STEPS[Math.min(step, GUIDE_STEPS.length - 1)];
  const sentence = buildSentence(picks);

  function pick(value: string) {
    playPop();
    setPicks((p) => ({ ...p, [current.step]: value }));
    setOwn("");
    setStep((s) => s + 1);
  }
  function skip() {
    setPicks((p) => {
      const n = { ...p };
      delete n[current.step];
      return n;
    });
    setStep((s) => s + 1);
  }
  function back() {
    const prev = Math.max(0, step - 1);
    setPicks((p) => {
      const n = { ...p };
      delete n[GUIDE_STEPS[prev].step];
      return n;
    });
    setStep(prev);
  }
  function restart() {
    setPicks({});
    setOwn("");
    setStep(0);
    setRound((r) => r + 1);
  }
  function insert(andMore: boolean) {
    onInsert(plain(sentence));
    if (andMore) restart();
    else onClose();
  }

  const cars = GUIDE_STEPS.filter((s) => picks[s.step]);

  return (
    <section aria-label={t("guide.open")} className="guide-in mb-3 rounded-2xl border border-line bg-paper p-4">
      {/* Obie asks */}
      <div className="flex items-start gap-3">
        <ObiePhoto size={40} className="shrink-0" />
        <div className="min-w-0 flex-1">
          {finished ? (
            <p className="font-jp text-lg font-bold text-pine">
              <Furigana text="できた！" />
              <span className="ml-2 align-middle text-xs font-semibold text-muted">{t("guide.done")}</span>
            </p>
          ) : (
            <p key={step} className="guide-ask font-jp text-lg font-bold text-pine">
              {current.ask}
              <span className="ml-2 align-middle text-xs font-semibold text-muted">
                {t(`guide.ask.${current.step}`)}
              </span>
            </p>
          )}
          {/* Where we are: one dot per question. */}
          <div className="mt-1.5 flex gap-1" aria-hidden>
            {GUIDE_STEPS.map((s, k) => (
              <span
                key={s.step}
                className={`h-1.5 rounded-full transition-all ${
                  k < step ? "w-4 bg-moss" : k === step ? "w-6 bg-pine" : "w-4 bg-line"
                }`}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("guide.close")}
          className="-mr-1 -mt-1 rounded-full p-1.5 text-muted hover:bg-mint/60 hover:text-pine"
        >
          ✕
        </button>
      </div>

      {/* The train: one car per answer, in Japanese word order. */}
      <div className="mt-3 flex min-h-[3.25rem] flex-wrap items-center gap-x-1 gap-y-2 rounded-xl bg-cream/70 px-2 py-2">
        {cars.length === 0 && !finished ? (
          <span className="px-1 text-xs text-muted">{t("guide.trainEmpty")}</span>
        ) : (
          cars.map((s, k) => (
            <span key={`${round}-${s.step}`} className="flex items-center gap-1">
              {k > 0 && <span aria-hidden className="h-0.5 w-2 rounded bg-pine/30" />}
              <span
                className={`guide-car rounded-lg border border-line px-2 py-1 font-jp text-[15px] text-ink ${CAR_TINT[s.step]}`}
              >
                <Furigana text={picks[s.step] ?? ""} />
              </span>
            </span>
          ))
        )}
        {!finished && (
          <span className="flex items-center gap-1" aria-hidden>
            {cars.length > 0 && <span className="h-0.5 w-2 rounded bg-pine/30" />}
            <span className="guide-car-empty h-8 w-12 rounded-lg border-2 border-dashed border-pine/25" />
          </span>
        )}
      </div>

      {finished ? (
        <div className="mt-3 grid gap-3">
          {sentence ? (
            <p className="guide-sentence rounded-xl border border-apricot/40 bg-tint-sand px-3 py-3 font-jp text-lg leading-relaxed text-ink">
              <Furigana text={sentence} />
            </p>
          ) : (
            <p className="text-sm text-muted">{t("guide.nothing")}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {sentence && (
              <>
                <button
                  type="button"
                  onClick={() => insert(false)}
                  className="press-in rounded-full bg-pine px-4 py-2 text-sm font-bold text-cream"
                >
                  {t("guide.insert")}
                </button>
                <button
                  type="button"
                  onClick={() => insert(true)}
                  className="press-in rounded-full border border-line px-4 py-2 text-sm font-semibold text-pine hover:border-moss"
                >
                  {t("guide.insertMore")}
                </button>
              </>
            )}
            <button type="button" onClick={restart} className="px-2 py-2 text-sm text-muted hover:text-pine">
              {t("guide.restart")}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* "What did you do" answers are whole verb phrases, too long for two
              columns on a phone — one column there, two on wider screens. */}
          <div
            key={`${round}-${step}`}
            className={`guide-choices mt-3 grid gap-2 ${
              current.step === "what" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3"
            }`}
          >
            {CHUNKS[current.step].map((c, k) => (
              <button
                key={c.jp}
                type="button"
                onClick={() => pick(c.jp)}
                style={{ ["--k" as string]: String(k) }}
                className={`guide-chip press-in flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-paper px-2.5 text-left hover:border-moss hover:bg-mint/40 ${current.step === "what" ? "py-1.5" : "py-2"}`}
              >
                <span aria-hidden className="text-xl leading-none">
                  {c.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block font-jp text-[15px] leading-snug text-ink">
                    <Furigana text={c.jp} />
                  </span>
                  <span className="block text-[11px] leading-tight text-muted">{c.en}</span>
                </span>
              </button>
            ))}
          </div>

          {/* "What did you do" can also be typed: the one answer no list can
              cover. Goes in as typed. */}
          {current.step === "what" && (
            <form
              className="mt-2 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const v = own.trim().replace(/[。.]+$/, "");
                if (v) pick(v);
              }}
            >
              <input
                value={own}
                onChange={(e) => setOwn(e.target.value)}
                placeholder={t("guide.own")}
                className="min-w-0 flex-1 rounded-full border border-line bg-paper px-3 py-1.5 font-jp text-base text-ink placeholder:text-muted focus:border-moss focus:outline-none"
              />
              <button
                type="submit"
                disabled={!own.trim()}
                className="press-in rounded-full bg-pine px-3 py-1.5 text-sm font-bold text-cream disabled:opacity-40"
              >
                OK
              </button>
            </form>
          )}

          <div className="mt-3 flex items-center justify-between">
            {step > 0 ? (
              <button type="button" onClick={back} className="px-1 py-1 text-sm text-muted hover:text-pine">
                ← {t("guide.back")}
              </button>
            ) : (
              <span />
            )}
            {current.optional && (
              <button type="button" onClick={skip} className="rounded-full px-3 py-1 text-sm font-semibold text-moss-600 hover:bg-mint/60">
                {t("guide.skip")} →
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
