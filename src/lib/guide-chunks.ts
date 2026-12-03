/**
 * The pieces for "Write with Obie" (GuidedWriter): a sentence built one
 * question at a time, in Japanese word order —
 *
 *   いつ？ → だれと？ → どこで？ → なにをした？ → どうだった？
 *   今日(きょう)、 友(とも)だちと 公園(こうえん)で 散歩(さんぽ)しました。 楽(たの)しかったです。
 *
 * Every piece is written in the app's 漢字(かな) form, so it shows with
 * furigana and goes into the diary as plain text (readings stripped). The
 * English gloss stays English in every locale, like the word-order diagram
 * and the writing prompts. An emoji carries the meaning for anyone whose
 * English is shaky.
 *
 * Kept to N5 grammar on purpose: ます-form past, い-adjective past
 * (〜かったです), and the particles で / と / を / に. Every step but
 * "what did you do" can be skipped.
 */

export type GuideStep = "when" | "who" | "where" | "what" | "feel";

/** `plain` (feel only): the plain form, used before the casual ending な. */
export type Chunk = { jp: string; en: string; emoji: string; plain?: string };

export const GUIDE_STEPS: { step: GuideStep; ask: string; optional: boolean }[] = [
  { step: "when", ask: "いつ？", optional: true },
  { step: "who", ask: "だれと？", optional: true },
  { step: "where", ask: "どこで？", optional: true },
  { step: "what", ask: "なにをした？", optional: false },
  { step: "feel", ask: "どうだった？", optional: true },
];

export const CHUNKS: Record<GuideStep, Chunk[]> = {
  when: [
    { jp: "今日(きょう)", en: "today", emoji: "📅" },
    { jp: "昨日(きのう)", en: "yesterday", emoji: "⏪" },
    { jp: "今朝(けさ)", en: "this morning", emoji: "🌅" },
    { jp: "昼(ひる)", en: "at noon", emoji: "☀️" },
    { jp: "夜(よる)", en: "at night", emoji: "🌙" },
    { jp: "週末(しゅうまつ)", en: "on the weekend", emoji: "🎉" },
  ],
  who: [
    { jp: "一人(ひとり)で", en: "alone", emoji: "🙋" },
    { jp: "友(とも)だちと", en: "with a friend", emoji: "🧑‍🤝‍🧑" },
    { jp: "家族(かぞく)と", en: "with my family", emoji: "👨‍👩‍👧" },
    { jp: "犬(いぬ)と", en: "with my dog", emoji: "🐶" },
  ],
  where: [
    { jp: "家(いえ)で", en: "at home", emoji: "🏠" },
    { jp: "学校(がっこう)で", en: "at school", emoji: "🏫" },
    { jp: "会社(かいしゃ)で", en: "at work", emoji: "🏢" },
    { jp: "公園(こうえん)で", en: "at the park", emoji: "🌳" },
    { jp: "カフェで", en: "at a café", emoji: "☕" },
    { jp: "レストランで", en: "at a restaurant", emoji: "🍽️" },
    { jp: "スーパーで", en: "at the supermarket", emoji: "🛒" },
    { jp: "駅(えき)で", en: "at the station", emoji: "🚉" },
  ],
  what: [
    { jp: "ごはんを食(た)べました", en: "ate a meal", emoji: "🍚" },
    { jp: "ラーメンを食(た)べました", en: "ate ramen", emoji: "🍜" },
    { jp: "コーヒーを飲(の)みました", en: "drank coffee", emoji: "☕" },
    { jp: "料理(りょうり)を作(つく)りました", en: "cooked", emoji: "🍳" },
    { jp: "日本語(にほんご)を勉強(べんきょう)しました", en: "studied Japanese", emoji: "✏️" },
    { jp: "本(ほん)を読(よ)みました", en: "read a book", emoji: "📚" },
    { jp: "映画(えいが)を見(み)ました", en: "watched a movie", emoji: "🎬" },
    { jp: "アニメを見(み)ました", en: "watched anime", emoji: "📺" },
    { jp: "音楽(おんがく)を聞(き)きました", en: "listened to music", emoji: "🎵" },
    { jp: "ゲームをしました", en: "played games", emoji: "🎮" },
    { jp: "散歩(さんぽ)しました", en: "took a walk", emoji: "🐾" },
    { jp: "買(か)い物(もの)しました", en: "went shopping", emoji: "🛍️" },
    { jp: "仕事(しごと)をしました", en: "worked", emoji: "💼" },
    { jp: "そうじしました", en: "cleaned", emoji: "🧹" },
    { jp: "ゆっくり休(やす)みました", en: "rested", emoji: "🛋️" },
  ],
  feel: [
    { plain: "楽(たの)しかった", jp: "楽(たの)しかったです", en: "it was fun", emoji: "😄" },
    { plain: "おいしかった", jp: "おいしかったです", en: "it was tasty", emoji: "😋" },
    { plain: "うれしかった", jp: "うれしかったです", en: "I was happy", emoji: "😊" },
    { plain: "おもしろかった", jp: "おもしろかったです", en: "it was interesting", emoji: "🤩" },
    { plain: "むずかしかった", jp: "むずかしかったです", en: "it was hard", emoji: "😵" },
    { plain: "つかれた", jp: "つかれました", en: "I got tired", emoji: "😴" },
    { plain: "よかった", jp: "よかったです", en: "it was nice", emoji: "👍" },
  ],
};

/* ── After the first sentence: "add more" (2026-12-03) ──────────────────
   Once the base sentence exists, Obie offers ways to grow it, each once:
     どうして？  a reason with から, placed before the action
                 今日、おなかがすいていたから、友だちとラーメンを食べました。
     それから…   what happened next, its own sentence after the action
     でも…       a contrast, its own sentence after the feeling
     言い方      an ending on the feeling: よ / ね / よね / な (な takes the
                 plain form: 楽しかったな。)
   Kept to forms an N5–N4 learner meets early. */

export type ExtraKind = "reason" | "then" | "but" | "ending";

export const EXTRAS: Record<Exclude<ExtraKind, "ending">, Chunk[]> = {
  reason: [
    { jp: "天気(てんき)がよかったから", en: "because the weather was nice", emoji: "☀️" },
    { jp: "おなかがすいていたから", en: "because I was hungry", emoji: "🍽️" },
    { jp: "ひまだったから", en: "because I had free time", emoji: "🕊️" },
    { jp: "友(とも)だちにさそわれたから", en: "because a friend invited me", emoji: "📩" },
    { jp: "日本語(にほんご)を練習(れんしゅう)したかったから", en: "because I wanted to practise Japanese", emoji: "✏️" },
    { jp: "近(ちか)かったから", en: "because it was close", emoji: "📍" },
  ],
  then: [
    { jp: "コーヒーを飲(の)みました", en: "I drank coffee", emoji: "☕" },
    { jp: "散歩(さんぽ)しました", en: "I took a walk", emoji: "🐾" },
    { jp: "買(か)い物(もの)しました", en: "I went shopping", emoji: "🛍️" },
    { jp: "家(いえ)に帰(かえ)りました", en: "I went home", emoji: "🏠" },
    { jp: "日本語(にほんご)を勉強(べんきょう)しました", en: "I studied Japanese", emoji: "📖" },
    { jp: "ゆっくり休(やす)みました", en: "I rested", emoji: "🛋️" },
  ],
  but: [
    { jp: "ちょっと高(たか)かったです", en: "it was a bit expensive", emoji: "💸" },
    { jp: "人(ひと)が多(おお)かったです", en: "it was crowded", emoji: "👥" },
    { jp: "雨(あめ)がふっていました", en: "it was raining", emoji: "☔" },
    { jp: "少(すこ)しつかれました", en: "I got a little tired", emoji: "😮‍💨" },
    { jp: "時間(じかん)がありませんでした", en: "I didn't have time", emoji: "⏰" },
  ],
};

export type Ending = "" | "よ" | "ね" | "よね" | "な";

export const ENDINGS: { ending: Ending; en: string; emoji: string }[] = [
  { ending: "", en: "just say it", emoji: "。" },
  { ending: "よ", en: "telling someone", emoji: "📣" },
  { ending: "ね", en: "sharing a feeling", emoji: "🤝" },
  { ending: "よね", en: "checking they agree", emoji: "🙂" },
  { ending: "な", en: "to yourself (casual)", emoji: "💭" },
];

export type Picks = Partial<Record<GuideStep, string>> & {
  reason?: string;
  then?: string;
  but?: string;
  ending?: Ending;
};

/** One piece of the finished text, in order, for the train and the result. */
export type Part = { kind: GuideStep | ExtraKind | "joiner"; text: string };

/** The feeling with its ending: です + よ/ね/よね, or the plain form + な. */
function feelWithEnding(feel: string, ending: Ending | undefined): string {
  if (!ending) return feel;
  if (ending === "な") {
    const c = CHUNKS.feel.find((f) => f.jp === feel);
    return `${c?.plain ?? feel}な`;
  }
  return `${feel}${ending}`;
}

/**
 * The pieces in reading order:
 *   [when]、[reason]、[who][where][what]。それから、[then]。[feel+ending]。でも、[but]。
 */
export function buildParts(p: Picks): Part[] {
  const parts: Part[] = [];
  if (p.when) parts.push({ kind: "when", text: `${p.when}、` });
  if (p.reason) parts.push({ kind: "reason", text: `${p.reason}、` });
  if (p.who) parts.push({ kind: "who", text: p.who });
  if (p.where) parts.push({ kind: "where", text: p.where });
  if (p.what) parts.push({ kind: "what", text: `${p.what}。` });
  if (p.then) parts.push({ kind: "then", text: `それから、${p.then}。` });
  if (p.feel) parts.push({ kind: p.ending ? "ending" : "feel", text: `${feelWithEnding(p.feel, p.ending)}。` });
  if (p.but) parts.push({ kind: "but", text: `でも、${p.but}。` });
  // Without an action, a dangling 、 has nothing to lead into.
  if (!p.what && parts.length) parts[parts.length - 1].text = parts[parts.length - 1].text.replace(/、$/, "");
  return parts;
}

/** The whole text in 漢字(かな) form. */
export function buildSentence(p: Picks): string {
  return buildParts(p)
    .map((x) => x.text)
    .join("");
}
