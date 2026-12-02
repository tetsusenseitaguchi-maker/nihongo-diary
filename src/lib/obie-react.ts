/**
 * What Obie notices in a diary.
 *
 * Plain keyword matching, no AI: the diary's own words decide. A reaction is
 * at most one thing he holds up (an emoji and a short line in Japanese) and
 * at most one scene that drifts across the screen (snow, rain, petals,
 * fireworks). Both are optional; a diary that mentions none of these gets the
 * ordinary save celebration and nothing else.
 *
 * Lines are learning content, so they stay Japanese, written with readings in
 * the app's 漢字(かな) form for <Furigana>. Kept short and N5-friendly.
 *
 * Words are chosen so they do not hide inside other words: 本 alone would
 * fire on every 日本語, ゆき on every ゆきました, たび on そのたびに — hence
 * 本を / 雪 / 旅.
 *
 * Order matters: the first entry whose word appears in the diary wins, so the
 * more specific words (抹茶 before お茶, 誕生日 before ケーキ) come first.
 */

export type ObieScene = "snow" | "rain" | "sakura" | "fireworks" | "leaves";

export type ObieItem = { emoji: string; line: string };

type Rule = { words: string[]; emoji: string; line: string };
type SceneRule = { words: string[]; scene: ObieScene };

const ITEMS: Rule[] = [
  // Days
  { words: ["誕生日", "たんじょうび"], emoji: "🎂", line: "お誕生日(たんじょうび)おめでとう！" },
  { words: ["クリスマス"], emoji: "🎄", line: "メリークリスマス！" },
  { words: ["お正月", "おしょうがつ", "あけまして"], emoji: "🎍", line: "今年(ことし)もよろしくね！" },
  { words: ["プレゼント"], emoji: "🎁", line: "なにをもらったの？" },
  // Food and drink
  { words: ["ラーメン"], emoji: "🍜", line: "ラーメン、おいしそう！" },
  { words: ["うどん", "お蕎麦", "おそば", "そばを"], emoji: "🍜", line: "つるつる、いいなあ。" },
  { words: ["寿司", "すし", "スシ"], emoji: "🍣", line: "お寿司(すし)！ぼくも食(た)べたい！" },
  { words: ["カレー"], emoji: "🍛", line: "カレーのいいにおいがする…" },
  { words: ["焼肉", "やきにく"], emoji: "🥩", line: "焼肉(やきにく)！じゅうじゅう！" },
  { words: ["たこ焼き", "たこやき"], emoji: "🐙", line: "たこ焼(や)き、あつあつだね。" },
  { words: ["おにぎり"], emoji: "🍙", line: "おにぎり、半分(はんぶん)ちょうだい？" },
  { words: ["ピザ"], emoji: "🍕", line: "ピザ、いいなあ！" },
  { words: ["パンを", "パンが", "パン屋", "パンや"], emoji: "🍞", line: "パンのにおい、だいすき。" },
  { words: ["ケーキ"], emoji: "🍰", line: "ケーキ！あまいの、いいね。" },
  { words: ["アイス"], emoji: "🍦", line: "アイス、つめたくておいしいね。" },
  { words: ["抹茶", "まっちゃ"], emoji: "🍵", line: "抹茶(まっちゃ)、大人(おとな)だね。" },
  { words: ["コーヒー"], emoji: "☕", line: "コーヒーでひとやすみ。" },
  { words: ["お茶", "おちゃ"], emoji: "🍵", line: "お茶(ちゃ)、ほっとするね。" },
  { words: ["ビール", "お酒", "おさけ"], emoji: "🍺", line: "かんぱーい！" },
  { words: ["料理", "りょうり", "作りました", "つくりました"], emoji: "🍳", line: "料理(りょうり)、じょうずだね！" },
  // Animals
  { words: ["犬", "いぬ", "イヌ"], emoji: "🐶", line: "その犬(いぬ)、ぼくよりかわいい？" },
  { words: ["猫", "ねこ", "ネコ"], emoji: "🐱", line: "ねこ…ちょっとこわい。" },
  // Things to do
  { words: ["映画", "えいが"], emoji: "🎬", line: "どんな映画(えいが)だった？" },
  { words: ["音楽", "おんがく", "歌", "うた", "カラオケ"], emoji: "🎵", line: "ぼくも歌(うた)いたい！" },
  { words: ["ゲーム"], emoji: "🎮", line: "ゲーム、勝(か)った？" },
  { words: ["本を", "本が", "本屋", "読書", "どくしょ"], emoji: "📚", line: "どんな本(ほん)を読(よ)んだの？" },
  { words: ["テスト", "試験", "しけん"], emoji: "✏️", line: "テスト、がんばったね！" },
  { words: ["勉強", "べんきょう"], emoji: "✏️", line: "勉強(べんきょう)、えらい！" },
  { words: ["仕事", "しごと", "会社", "かいしゃ"], emoji: "💼", line: "お仕事(しごと)、おつかれさま！" },
  { words: ["旅行", "りょこう", "旅"], emoji: "✈️", line: "旅行(りょこう)、いいなあ！" },
  { words: ["電車", "でんしゃ"], emoji: "🚃", line: "がたんごとん。" },
  { words: ["海", "うみ"], emoji: "🌊", line: "海(うみ)、行(い)きたい！" },
  { words: ["山に", "山へ", "山を", "山登り", "山のぼり"], emoji: "⛰️", line: "山(やま)のぼり、たのしそう！" },
  { words: ["散歩", "さんぽ"], emoji: "🐾", line: "さんぽ！ぼくもつれてって！" },
  { words: ["公園", "こうえん"], emoji: "🌳", line: "公園(こうえん)、走(はし)りたい！" },
  { words: ["買い物", "かいもの", "ショッピング"], emoji: "🛍️", line: "なにを買(か)ったの？" },
  { words: ["サッカー"], emoji: "⚽", line: "ボール、追(お)いかけたい！" },
  { words: ["野球", "やきゅう"], emoji: "⚾", line: "ホームラン！" },
  { words: ["ジム", "運動", "うんどう", "ランニング"], emoji: "💪", line: "よく動(うご)いたね！" },
  { words: ["友達", "ともだち"], emoji: "🤝", line: "友達(ともだち)と、いいね。" },
  // How the day felt
  { words: ["風邪", "かぜをひ", "病気", "びょうき", "熱が", "ねつが"], emoji: "🩹", line: "だいじょうぶ？ゆっくり休(やす)んでね。" },
  { words: ["眠い", "ねむい", "疲れ", "つかれ"], emoji: "😴", line: "今日(きょう)は早(はや)くねようね。" },
  { words: ["暑い", "あつい"], emoji: "🥵", line: "あつい…水(みず)のんでね。" },
  { words: ["寒い", "さむい"], emoji: "🧣", line: "さむいね。あったかくしてね。" },
  { words: ["嬉しい", "うれしい", "楽しかった", "たのしかった"], emoji: "✨", line: "ぼくもうれしい！" },
];

const SCENES: SceneRule[] = [
  { words: ["花火", "はなび"], scene: "fireworks" },
  { words: ["雪"], scene: "snow" },
  { words: ["雨", "あめが", "あめで"], scene: "rain" },
  { words: ["桜", "さくら", "花見", "はなみ"], scene: "sakura" },
  { words: ["紅葉", "こうよう", "もみじ"], scene: "leaves" },
];

const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

/** What Obie reacts to in `text`, or nulls when nothing catches his eye. */
export function obieReaction(text: string): { item: ObieItem | null; scene: ObieScene | null } {
  const t = (text ?? "").normalize("NFKC");
  const rule = ITEMS.find((r) => has(t, r.words));
  const scene = SCENES.find((r) => has(t, r.words))?.scene ?? null;
  return { item: rule ? { emoji: rule.emoji, line: rule.line } : null, scene };
}
