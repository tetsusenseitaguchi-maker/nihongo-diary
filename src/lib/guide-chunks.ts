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

export type Chunk = { jp: string; en: string; emoji: string };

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
    { jp: "楽(たの)しかったです", en: "it was fun", emoji: "😄" },
    { jp: "おいしかったです", en: "it was tasty", emoji: "😋" },
    { jp: "うれしかったです", en: "I was happy", emoji: "😊" },
    { jp: "おもしろかったです", en: "it was interesting", emoji: "🤩" },
    { jp: "むずかしかったです", en: "it was hard", emoji: "😵" },
    { jp: "つかれました", en: "I got tired", emoji: "😴" },
    { jp: "よかったです", en: "it was nice", emoji: "👍" },
  ],
};

export type Picks = Partial<Record<GuideStep, string>>;

/**
 * The sentence the picks make, in 漢字(かな) form:
 *   [when]、[who][where][what]。[feel]。
 * The comma after "when" is the only one; a feeling becomes its own
 * sentence, which is how a beginner would write it.
 */
export function buildSentence(p: Picks): string {
  let first = "";
  if (p.when) first += `${p.when}、`;
  if (p.who) first += p.who;
  if (p.where) first += p.where;
  if (p.what) first += `${p.what}。`;
  else if (first) first = first.replace(/、$/, "");
  const second = p.feel ? `${p.feel}。` : "";
  return first + second;
}
