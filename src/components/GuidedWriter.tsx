"use client";

import { useState } from "react";
import { Furigana } from "@/components/Furigana";
import { ObiePhoto } from "@/components/ObiePhoto";
import { useT } from "@/contexts/locale";
import { playPop } from "@/lib/sfx";
import {
  CHUNKS,
  ENDINGS,
  EXTRAS,
  GUIDE_STEPS,
  buildParts,
  buildSentence,
  type Chunk,
  type ExtraKind,
  type Part,
  type Picks,
} from "@/lib/guide-chunks";

/**
 * "Write with Obie": for someone who can read kana but does not know how to
 * start a sentence. Obie asks one thing at a time — いつ？ だれと？ どこで？
 * なにをした？ どうだった？ — and every tap adds a car to a little train,
 * the same picture as the word-order hint (TrainDiagram), so the learner
 * watches Japanese word order build itself.
 *
 * Then (2026-12-03) the sentence can grow: a reason with から, what happened
 * next (それから), a contrast (でも), and an ending on the feeling
 * (よ / ね / よね / な) — each offered once, each showing where it goes.
 * At the end the text goes into the diary at the cursor (readings stripped,
 * as with the starters). Nothing here talks to the server.
 */

const CAR_TINT: Record<Part["kind"], string> = {
  when: "bg-tint-green",
  who: "bg-tint-sage",
  where: "bg-tint-blue",
  what: "bg-tint-sand border-apricot/60",
  feel: "bg-mint",
  reason: "bg-[#f3e8f6]",
  then: "bg-tint-blue",
  but: "bg-[#fbe9e4]",
  ending: "bg-mint",
  joiner: "bg-paper",
};

/** Obie's question for each "add more" option (learning content: Japanese). */
const EXTRA_ASK: Record<ExtraKind, string> = {
  reason: "どうして？",
  then: "それから？",
  but: "でも…？",
  ending: "どんな言(い)い方(かた)にする？",
};
const EXTRA_EMOJI: Record<ExtraKind, string> = { reason: "🤔", then: "➡️", but: "↔️", ending: "🎀" };

const plain = (s: string) => s.replace(/[（(][ぁ-んァ-ヶー]+[）)]/g, "");

type Phase = { kind: "base"; step: number } | { kind: "menu" } | { kind: "extra"; extra: ExtraKind } | { kind: "done" };

export function GuidedWriter({
  onInsert,
  onClose,
}: {
  onInsert: (text: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [phase, setPhase] = useState<Phase>({ kind: "base", step: 0 });
  const [picks, setPicks] = useState<Picks>({});
  const [own, setOwn] = useState("");
  const [round, setRound] = useState(0);
  const sentence = buildSentence(picks);
  const parts = buildParts(picks);

  const baseStep = phase.kind === "base" ? GUIDE_STEPS[phase.step] : null;
  const stepIndex = phase.kind === "base" ? phase.step : GUIDE_STEPS.length;

  /** Extras still on offer: each once; an ending needs a feeling to sit on. */
  const extrasLeft = (["reason", "then", "but", "ending"] as ExtraKind[]).filter((k) =>
    k === "ending" ? picks.feel && picks.ending === undefined : picks[k] === undefined,
  );

  function afterBase(next: number) {
    if (next < GUIDE_STEPS.length) setPhase({ kind: "base", step: next });
    else setPhase({ kind: "menu" });
  }
  function pickBase(value: string) {
    if (!baseStep) return;
    playPop();
    setPicks((p) => ({ ...p, [baseStep.step]: value }));
    setOwn("");
    afterBase((phase as { step: number }).step + 1);
  }
  function skipBase() {
    if (!baseStep) return;
    setPicks((p) => {
      const n = { ...p };
      delete n[baseStep.step];
      return n;
    });
    afterBase((phase as { step: number }).step + 1);
  }
  function backBase() {
    if (phase.kind !== "base") return;
    const prev = Math.max(0, phase.step - 1);
    setPicks((p) => {
      const n = { ...p };
      delete n[GUIDE_STEPS[prev].step];
      return n;
    });
    setPhase({ kind: "base", step: prev });
  }
  function pickExtra(kind: ExtraKind, value: string) {
    playPop();
    setPicks((p) => ({ ...p, [kind]: value }));
    setPhase({ kind: "menu" });
  }
  function restart() {
    setPicks({});
    setOwn("");
    setPhase({ kind: "base", step: 0 });
    setRound((r) => r + 1);
  }
  function insert(andMore: boolean) {
    onInsert(plain(sentence));
    if (andMore) restart();
    else onClose();
  }

  // What Obie is asking right now.
  let ask: { jp: string; ui: string };
  if (phase.kind === "base") ask = { jp: baseStep!.ask, ui: t(`guide.ask.${baseStep!.step}`) };
  else if (phase.kind === "menu") ask = { jp: "もっと書(か)く？", ui: t("guide.more.ask") };
  else if (phase.kind === "extra") ask = { jp: EXTRA_ASK[phase.extra], ui: t(`guide.more.${phase.extra}.ask`) };
  else ask = { jp: "できた！", ui: t("guide.done") };

  const chips: Chunk[] | null =
    phase.kind === "base" ? CHUNKS[baseStep!.step] : phase.kind === "extra" && phase.extra !== "ending" ? EXTRAS[phase.extra] : null;
  const onePerRow = (phase.kind === "base" && baseStep!.step === "what") || phase.kind === "extra";

  return (
    <section aria-label={t("guide.open")} className="guide-in mb-3 rounded-2xl border border-line bg-paper p-4">
      {/* Obie asks */}
      <div className="flex items-start gap-3">
        <ObiePhoto size={40} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p key={`${phase.kind}-${stepIndex}-${phase.kind === "extra" ? phase.extra : ""}`} className="guide-ask font-jp text-lg font-bold text-pine">
            <Furigana text={ask.jp} />
            <span className="ml-2 align-middle text-xs font-semibold text-muted">{ask.ui}</span>
          </p>
          {/* Where we are: one dot per base question, then one for "more". */}
          <div className="mt-1.5 flex gap-1" aria-hidden>
            {[...GUIDE_STEPS.map((s) => s.step), "more"].map((s, k) => (
              <span
                key={s}
                className={`h-1.5 rounded-full transition-all ${
                  k < stepIndex ? "w-4 bg-moss" : k === stepIndex ? "w-6 bg-pine" : "w-4 bg-line"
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

      {/* The train: one car per piece, in reading order. */}
      <div className="mt-3 flex min-h-[3.25rem] flex-wrap items-center gap-x-1 gap-y-2 rounded-xl bg-cream/70 px-2 py-2">
        {parts.length === 0 ? (
          <span className="px-1 text-xs text-muted">{t("guide.trainEmpty")}</span>
        ) : (
          parts.map((part, k) => (
            <span key={`${round}-${part.kind}-${part.text}`} className="flex items-center gap-1">
              {k > 0 && <span aria-hidden className="h-0.5 w-2 rounded bg-pine/30" />}
              <span className={`guide-car rounded-lg border border-line px-2 py-1 font-jp text-[15px] text-ink ${CAR_TINT[part.kind]}`}>
                <Furigana text={part.text.replace(/[、。]$/, "")} />
              </span>
            </span>
          ))
        )}
        {phase.kind === "base" && (
          <span className="flex items-center gap-1" aria-hidden>
            {parts.length > 0 && <span className="h-0.5 w-2 rounded bg-pine/30" />}
            <span className="guide-car-empty h-8 w-12 rounded-lg border-2 border-dashed border-pine/25" />
          </span>
        )}
      </div>

      {/* The text so far, once there is a whole sentence. */}
      {phase.kind !== "base" && sentence && (
        <p key={sentence} className="guide-sentence mt-3 rounded-xl border border-apricot/40 bg-tint-sand px-3 py-3 font-jp text-lg leading-relaxed text-ink">
          <Furigana text={sentence} />
        </p>
      )}

      {/* Chips for a base question or an extra. */}
      {chips && (
        <div key={`${round}-${phase.kind}-${stepIndex}`} className={`guide-choices mt-3 grid gap-2 ${onePerRow ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}>
          {chips.map((c, k) => (
            <button
              key={c.jp}
              type="button"
              onClick={() => (phase.kind === "base" ? pickBase(c.jp) : pickExtra((phase as { extra: ExtraKind }).extra, c.jp))}
              style={{ ["--k" as string]: String(k) }}
              className={`guide-chip press-in flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-paper px-2.5 text-left hover:border-moss hover:bg-mint/40 ${onePerRow ? "py-1.5" : "py-2"}`}
            >
              <span aria-hidden className="text-xl leading-none">{c.emoji}</span>
              <span className="min-w-0">
                <span className="block font-jp text-[15px] leading-snug text-ink">
                  <Furigana text={c.jp} />
                </span>
                <span className="block text-[11px] leading-tight text-muted">{c.en}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Endings: the same feeling, said four ways. Each chip shows the result. */}
      {phase.kind === "extra" && phase.extra === "ending" && picks.feel && (
        <div className="guide-choices mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ENDINGS.map((e, k) => {
            const preview = buildParts({ feel: picks.feel, ending: e.ending })[0]?.text ?? "";
            return (
              <button
                key={e.ending || "plain"}
                type="button"
                onClick={() => pickExtra("ending", e.ending)}
                style={{ ["--k" as string]: String(k) }}
                className="guide-chip press-in flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-paper px-2.5 py-1.5 text-left hover:border-moss hover:bg-mint/40"
              >
                <span aria-hidden className="w-6 text-center font-jp text-lg font-bold text-apricot">{e.ending || "。"}</span>
                <span className="min-w-0">
                  <span className="block font-jp text-[15px] leading-snug text-ink">
                    <Furigana text={preview} />
                  </span>
                  <span className="block text-[11px] leading-tight text-muted">{e.en}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* "What did you do" can also be typed: the one answer no list can cover. */}
      {phase.kind === "base" && baseStep!.step === "what" && (
        <form
          className="mt-2 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = own.trim().replace(/[。.]+$/, "");
            if (v) pickBase(v);
          }}
        >
          <input
            value={own}
            onChange={(e) => setOwn(e.target.value)}
            placeholder={t("guide.own")}
            className="min-w-0 flex-1 rounded-full border border-line bg-paper px-3 py-1.5 font-jp text-base text-ink placeholder:text-muted focus:border-moss focus:outline-none"
          />
          <button type="submit" disabled={!own.trim()} className="press-in rounded-full bg-pine px-3 py-1.5 text-sm font-bold text-cream disabled:opacity-40">
            OK
          </button>
        </form>
      )}

      {/* "Add more": the ways the sentence can grow, each once. */}
      {phase.kind === "menu" && (
        <div className="guide-choices mt-3 grid grid-cols-2 gap-2">
          {extrasLeft.map((k, i) => (
            <button
              key={k}
              type="button"
              onClick={() => setPhase({ kind: "extra", extra: k })}
              style={{ ["--k" as string]: String(i) }}
              className="guide-chip press-in flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-paper px-2.5 py-2 text-left hover:border-moss hover:bg-mint/40"
            >
              <span aria-hidden className="text-xl leading-none">{EXTRA_EMOJI[k]}</span>
              <span className="min-w-0">
                <span className="block font-jp text-[15px] font-semibold leading-snug text-ink">
                  <Furigana text={t(`guide.more.${k}.label`)} />
                </span>
                <span className="block text-[11px] leading-tight text-muted">{t(`guide.more.${k}.hint`)}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Footer: back / skip during the questions; finish once there is text. */}
      {phase.kind === "base" ? (
        <div className="mt-3 flex items-center justify-between">
          {phase.step > 0 ? (
            <button type="button" onClick={backBase} className="px-1 py-1 text-sm text-muted hover:text-pine">
              ← {t("guide.back")}
            </button>
          ) : (
            <span />
          )}
          {baseStep!.optional && (
            <button type="button" onClick={skipBase} className="rounded-full px-3 py-1 text-sm font-semibold text-moss-600 hover:bg-mint/60">
              {t("guide.skip")} →
            </button>
          )}
        </div>
      ) : phase.kind === "extra" ? (
        <div className="mt-3">
          <button type="button" onClick={() => setPhase({ kind: "menu" })} className="px-1 py-1 text-sm text-muted hover:text-pine">
            ← {t("guide.back")}
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {sentence ? (
            <>
              <button type="button" onClick={() => insert(false)} className="press-in rounded-full bg-pine px-4 py-2 text-sm font-bold text-cream">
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
          ) : (
            <p className="text-sm text-muted">{t("guide.nothing")}</p>
          )}
          <button type="button" onClick={restart} className="px-2 py-2 text-sm text-muted hover:text-pine">
            {t("guide.restart")}
          </button>
        </div>
      )}
    </section>
  );
}
