/**
 * What Obie notices in a diary.
 *
 * Plain keyword matching, no AI: the diary's own words decide. A reaction is
 * at most one thing he holds up (an emoji and a short line in Japanese) and
 * at most one scene that drifts across the screen (snow, rain, petals,
 * leaves, fireworks). Both are optional; a diary that mentions none of these
 * gets the ordinary save celebration and nothing else.
 *
 * Each rule has a few lines, so someone who writes about ramen every week
 * does not hear the same sentence every time. The line is picked from the
 * diary text itself (a hash), not Math.random: the reaction renders on the
 * server too (diary page), and a random pick would differ between server
 * and browser.
 *
 * Lines are learning content, so they stay Japanese, written with readings in
 * the app's 漢字(かな) form for <Furigana>. Kept short and N5-friendly.
 *
 * Words are chosen so they do not hide inside other words: 本 alone would
 * fire on every 日本語, ゆき on every ゆきました, たび on そのたびに — hence
 * 本を / 雪 / 旅. Likewise かんじ (感じました), そうじ (そうじゃない) and a bare
 * 海 (海外) are left out.
 *
 * Order matters: the first entry whose word appears in the diary wins, so the
 * more specific words come first (誕生日 before ケーキ, 抹茶 before お茶,
 * 雪だるま before 寒い, 夏祭り before 暑い).
 */

export type ObieScene = "snow" | "rain" | "sakura" | "fireworks" | "leaves";

export type ObieItem = { emoji: string; line: string };

type Rule = { words: string[]; emoji: string; lines: string[] };
type SceneRule = { words: string[]; scene: ObieScene };

const ITEMS: Rule[] = [
  // Days and seasons
  { words: ["誕生日", "たんじょうび"], emoji: "🎂", lines: ["お誕生日(たんじょうび)おめでとう！", "ケーキ、食(た)べた？", "すてきな一年(いちねん)になりますように！"] },
  { words: ["クリスマス"], emoji: "🎄", lines: ["メリークリスマス！", "サンタさん、来(き)た？"] },
  { words: ["お正月", "おしょうがつ", "あけまして"], emoji: "🎍", lines: ["今年(ことし)もよろしくね！", "おもち、食(た)べた？"] },
  { words: ["初詣", "はつもうで", "神社", "じんじゃ", "お寺", "おてら"], emoji: "⛩️", lines: ["なにをお願(ねが)いしたの？", "おみくじ、どうだった？"] },
  { words: ["夏祭り", "なつまつり", "お祭り", "おまつり", "祭り"], emoji: "🏮", lines: ["お祭(まつ)り！ぼくも行(い)きたい！", "なにを食(た)べたの？", "ゆかた、着(き)た？"] },
  { words: ["花見", "はなみ"], emoji: "🍡", lines: ["お花見(はなみ)、いいなあ！", "だんご、半分(はんぶん)ちょうだい？"] },
  { words: ["紅葉狩り", "もみじがり"], emoji: "🍁", lines: ["きれいな色(いろ)だった？", "秋(あき)だね。"] },
  { words: ["雪だるま", "ゆきだるま"], emoji: "⛄", lines: ["雪(ゆき)だるま、ぼくも作(つく)りたい！", "なまえ、つけた？"] },
  { words: ["温泉", "おんせん"], emoji: "♨️", lines: ["温泉(おんせん)、ぽかぽかだね。", "いいなあ、ゆっくりできた？"] },
  { words: ["プレゼント"], emoji: "🎁", lines: ["なにをもらったの？", "だれにあげたの？"] },
  // Food and drink
  { words: ["ラーメン"], emoji: "🍜", lines: ["ラーメン、おいしそう！", "何(なに)ラーメン？しょうゆ？みそ？", "ずるずる…いいなあ。"] },
  { words: ["うどん", "お蕎麦", "おそば", "そばを"], emoji: "🍜", lines: ["つるつる、いいなあ。", "あったかいの？つめたいの？"] },
  { words: ["寿司", "すし", "スシ"], emoji: "🍣", lines: ["お寿司(すし)！ぼくも食(た)べたい！", "なんのネタが好(す)き？"] },
  { words: ["カレー"], emoji: "🍛", lines: ["カレーのいいにおいがする…", "からかった？"] },
  { words: ["焼肉", "やきにく"], emoji: "🥩", lines: ["焼肉(やきにく)！じゅうじゅう！", "おなかいっぱい？"] },
  { words: ["たこ焼き", "たこやき"], emoji: "🐙", lines: ["たこ焼(や)き、あつあつだね。", "ふーふーして食(た)べてね。"] },
  { words: ["おにぎり"], emoji: "🍙", lines: ["おにぎり、半分(はんぶん)ちょうだい？", "なに味(あじ)？"] },
  { words: ["ピザ"], emoji: "🍕", lines: ["ピザ、いいなあ！", "チーズ、のびた？"] },
  { words: ["パンを", "パンが", "パン屋", "パンや"], emoji: "🍞", lines: ["パンのにおい、だいすき。", "焼(や)きたて？"] },
  { words: ["ケーキ"], emoji: "🍰", lines: ["ケーキ！あまいの、いいね。", "ひとくちちょうだい？"] },
  { words: ["アイス"], emoji: "🍦", lines: ["アイス、つめたくておいしいね。", "なに味(あじ)だった？"] },
  { words: ["抹茶", "まっちゃ"], emoji: "🍵", lines: ["抹茶(まっちゃ)、大人(おとな)だね。", "にがかった？"] },
  { words: ["カフェ"], emoji: "☕", lines: ["カフェでひとやすみ、いいね。", "なにをのんだの？"] },
  { words: ["コーヒー"], emoji: "☕", lines: ["コーヒーでひとやすみ。", "ブラック？"] },
  { words: ["お茶", "おちゃ"], emoji: "🍵", lines: ["お茶(ちゃ)、ほっとするね。"] },
  { words: ["ビール", "お酒", "おさけ"], emoji: "🍺", lines: ["かんぱーい！", "のみすぎないでね。"] },
  { words: ["コンビニ"], emoji: "🏪", lines: ["コンビニ、なんでもあるよね。", "なにを買(か)ったの？"] },
  { words: ["料理", "りょうり", "作りました", "つくりました"], emoji: "🍳", lines: ["料理(りょうり)、じょうずだね！", "なにを作(つく)ったの？"] },
  // Animals
  { words: ["犬", "いぬ", "イヌ"], emoji: "🐶", lines: ["その犬(いぬ)、ぼくよりかわいい？", "お友達(ともだち)になれるかな？"] },
  { words: ["猫", "ねこ", "ネコ"], emoji: "🐱", lines: ["ねこ…ちょっとこわい。", "ねこ、なでた？"] },
  // Things to do
  { words: ["アニメ", "漫画", "まんが", "マンガ"], emoji: "📺", lines: ["なにを見(み)たの？", "ぼくも出(で)たいなあ。"] },
  { words: ["映画", "えいが"], emoji: "🎬", lines: ["どんな映画(えいが)だった？", "おもしろかった？"] },
  { words: ["音楽", "おんがく", "歌", "うた", "カラオケ"], emoji: "🎵", lines: ["ぼくも歌(うた)いたい！", "なにを歌(うた)ったの？"] },
  { words: ["ゲーム"], emoji: "🎮", lines: ["ゲーム、勝(か)った？", "つぎはぼくもやる！"] },
  { words: ["本を", "本が", "本屋", "読書", "どくしょ"], emoji: "📚", lines: ["どんな本(ほん)を読(よ)んだの？", "おもしろかった？"] },
  { words: ["漢字"], emoji: "✍️", lines: ["漢字(かんじ)、えらい！", "むずかしい漢字(かんじ)だった？"] },
  { words: ["宿題", "しゅくだい"], emoji: "📝", lines: ["宿題(しゅくだい)、おわった？", "がんばってるね！"] },
  { words: ["テスト", "試験", "しけん"], emoji: "✏️", lines: ["テスト、がんばったね！", "どうだった？"] },
  { words: ["勉強", "べんきょう"], emoji: "✏️", lines: ["勉強(べんきょう)、えらい！", "毎日(まいにち)すごいね。"] },
  { words: ["アルバイト", "バイト"], emoji: "👕", lines: ["バイト、おつかれさま！", "いそがしかった？"] },
  { words: ["仕事", "しごと", "会社", "かいしゃ"], emoji: "💼", lines: ["お仕事(しごと)、おつかれさま！", "今日(きょう)もがんばったね。"] },
  { words: ["引っ越し", "引越し", "ひっこし"], emoji: "📦", lines: ["引(ひ)っ越(こ)し、たいへんだね！", "新(あたら)しい部屋(へや)、どう？"] },
  { words: ["掃除"], emoji: "🧹", lines: ["ぴかぴかだね！"] },
  { words: ["旅行", "りょこう", "旅"], emoji: "✈️", lines: ["旅行(りょこう)、いいなあ！", "どこに行(い)ったの？", "おみやげは？"] },
  { words: ["電車", "でんしゃ"], emoji: "🚃", lines: ["がたんごとん。", "電車(でんしゃ)、こんでた？"] },
  { words: ["海に", "海へ", "海で", "海が", "海を", "海は", "うみに", "うみで"], emoji: "🌊", lines: ["海(うみ)、行(い)きたい！", "およいだ？"] },
  { words: ["山に", "山へ", "山を", "山登り", "山のぼり"], emoji: "⛰️", lines: ["山(やま)のぼり、たのしそう！", "てっぺんまで行(い)けた？"] },
  { words: ["散歩", "さんぽ"], emoji: "🐾", lines: ["さんぽ！ぼくもつれてって！", "どこまで歩(ある)いたの？"] },
  { words: ["公園", "こうえん"], emoji: "🌳", lines: ["公園(こうえん)、走(はし)りたい！", "だれと行(い)ったの？"] },
  { words: ["買い物", "かいもの", "ショッピング"], emoji: "🛍️", lines: ["なにを買(か)ったの？", "いいもの、あった？"] },
  { words: ["サッカー"], emoji: "⚽", lines: ["ボール、追(お)いかけたい！", "ゴール、きめた？"] },
  { words: ["野球", "やきゅう"], emoji: "⚾", lines: ["ホームラン！", "どっちが勝(か)ったの？"] },
  { words: ["ジム", "運動", "うんどう", "ランニング"], emoji: "💪", lines: ["よく動(うご)いたね！", "えらい！ストレッチもしてね。"] },
  { words: ["友達", "ともだち"], emoji: "🤝", lines: ["友達(ともだち)と、いいね。", "なにをして遊(あそ)んだの？"] },
  { words: ["家族", "かぞく"], emoji: "🏠", lines: ["家族(かぞく)、いいね。", "みんな元気(げんき)？"] },
  // How the day felt
  { words: ["ホームシック", "さびしい", "寂しい", "さみしい"], emoji: "🫂", lines: ["ぼくがいるよ。", "さびしい日(ひ)もあるよね。書(か)いてくれてありがとう。"] },
  { words: ["風邪", "かぜをひ", "病気", "びょうき", "熱が", "ねつが"], emoji: "🩹", lines: ["だいじょうぶ？ゆっくり休(やす)んでね。", "あったかくして、ねてね。"] },
  { words: ["眠い", "ねむい", "疲れ", "つかれ"], emoji: "😴", lines: ["今日(きょう)は早(はや)くねようね。", "おつかれさま。"] },
  { words: ["暑い", "あつい"], emoji: "🥵", lines: ["あつい…水(みず)のんでね。", "アイス、食(た)べたいね。"] },
  { words: ["寒い", "さむい"], emoji: "🧣", lines: ["さむいね。あったかくしてね。", "ぼくのマフラー、かしてあげる。"] },
  { words: ["嬉しい", "うれしい", "楽しかった", "たのしかった"], emoji: "✨", lines: ["ぼくもうれしい！", "いい一日(いちにち)だったね！"] },
];

const SCENES: SceneRule[] = [
  { words: ["花火", "はなび"], scene: "fireworks" },
  { words: ["雪"], scene: "snow" },
  { words: ["雨", "あめが", "あめで"], scene: "rain" },
  { words: ["桜", "さくら", "花見", "はなみ"], scene: "sakura" },
  { words: ["紅葉", "こうよう", "もみじ"], scene: "leaves" },
];

const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

/** A small, stable hash of the text — the same diary always picks the same line. */
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** What Obie reacts to in `text`, or nulls when nothing catches his eye. */
export function obieReaction(text: string): { item: ObieItem | null; scene: ObieScene | null } {
  const t = (text ?? "").normalize("NFKC");
  const rule = ITEMS.find((r) => has(t, r.words));
  const scene = SCENES.find((r) => has(t, r.words))?.scene ?? null;
  const item = rule ? { emoji: rule.emoji, line: rule.lines[hash(t) % rule.lines.length] } : null;
  return { item, scene };
}
