/**
 * 今日のコアイメージ — one grammar idea a day, the way Tetsu teaches it:
 * the picture first (what the word *does*), then two everyday sentences.
 *
 * ⚠️ Draft wording (2026-12-14) for Tetsu to check. The core image is his
 * teaching, so `image` (the Japanese one-liner), `core` and `body` should
 * read the way he would say them in a lesson.
 *
 * English only for now (en.json is the source of truth and other languages
 * come after); `jp` uses the 漢字(かな) notation <Furigana> renders.
 * `video` is an optional link to the matching Tetsu Sensei video.
 * `svg` is our own static drawing in a 160×90 box.
 */
export type CoreImage = {
  id: string;
  head: string;
  image: string;
  core: string;
  body: string;
  examples: { jp: string; en: string }[];
  video?: string;
  svg: string;
};

export const CORE_IMAGES: CoreImage[] = [
  {
    id: "ni",
    head: "に",
    image: "ここに着く",
    core: "A point you land on",
    body: "に marks the exact point something reaches — a place you arrive at, a time on the clock, a person who receives.",
    examples: [
      { jp: "7時(じ)に起(お)きました。", en: "I got up at 7." },
      { jp: "友達(ともだち)に手紙(てがみ)を書(か)きました。", en: "I wrote a letter to a friend." },
    ],
    svg: "<path d=\"M20 70 H140\" stroke=\"#f0e8d8\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M24 40 L107.3 60.8\" stroke=\"#5b8a6f\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M112 62 L104.3 64.3 L106.3 56.3Z\" fill=\"#5b8a6f\"/><circle cx=\"122\" cy=\"66\" r=\"9\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"122\" cy=\"66\" r=\"3\" fill=\"#fff\"/>",
  },
  {
    id: "de",
    head: "で",
    image: "ここが舞台",
    core: "The stage where it happens",
    body: "で sets the stage: where an action takes place, or what you use to do it. The action happens inside the frame.",
    examples: [
      { jp: "図書館(としょかん)で勉強(べんきょう)しました。", en: "I studied at the library." },
      { jp: "電車(でんしゃ)で行(い)きます。", en: "I'll go by train." },
    ],
    svg: "<rect x=\"22\" y=\"18\" width=\"116\" height=\"58\" rx=\"8\" fill=\"#e8efe7\" stroke=\"#5b8a6f\" stroke-width=\"2\" stroke-dasharray=\"6 5\"/><path d=\"M30 76 H130\" stroke=\"#233d30\" stroke-width=\"3\"/><circle cx=\"70\" cy=\"53\" r=\"6\" fill=\"#F2C9A0\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M61 70 C61 62 65 60 70 60 C75 60 79 62 79 70Z\" fill=\"#5b8a6f\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"84\" y=\"50\" width=\"22\" height=\"16\" rx=\"2\" fill=\"#F7F3EA\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M95 50 V66\" stroke=\"#25302b\" stroke-width=\"1.4\"/><path d=\"M60 40 l-6 -6 M80 40 l6 -6 M70 36 v-8\" stroke=\"#e0915c\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
  },
  {
    id: "wo",
    head: "を",
    image: "これに働きかける",
    core: "The thing the action hits",
    body: "を points at what the action works on — the thing you eat, read, or move. With movement verbs it is the space you pass through.",
    examples: [
      { jp: "パンを食(た)べました。", en: "I ate bread." },
      { jp: "公園(こうえん)を散歩(さんぽ)しました。", en: "I took a walk through the park." },
    ],
    svg: "<circle cx=\"46\" cy=\"55\" r=\"6\" fill=\"#F2C9A0\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M37 72 C37 64 41 62 46 62 C51 62 55 64 55 72Z\" fill=\"#5b8a6f\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M58 52 L93.2 52.0\" stroke=\"#e0915c\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M98 52 L91.1 56.1 L91.1 47.9Z\" fill=\"#e0915c\"/><rect x=\"104\" y=\"38\" width=\"30\" height=\"30\" rx=\"5\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M100 34 l-5 -5 M100 72 l-5 5 M140 34 l5 -5 M140 72 l5 5\" stroke=\"#e0915c\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
  },
  {
    id: "wa",
    head: "は",
    image: "スポットライト",
    core: "Spotlight on the topic",
    body: "は turns the spotlight on a topic: 'as for this…'. Then the rest of the sentence says something about it. It also quietly sets it apart from other things.",
    examples: [
      { jp: "私(わたし)は学生(がくせい)です。", en: "I'm a student." },
      { jp: "お酒(さけ)は飲(の)みません。", en: "Alcohol, I don't drink." },
    ],
    svg: "<path d=\"M80 6 L50 76 H110Z\" fill=\"#FFE9A8\" opacity=\".75\"/><rect x=\"72\" y=\"2\" width=\"16\" height=\"10\" rx=\"2\" fill=\"#233d30\"/><rect x=\"64\" y=\"50\" width=\"32\" height=\"24\" rx=\"5\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"20\" y=\"58\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\".6\"/><rect x=\"118\" y=\"58\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\".6\"/>",
  },
  {
    id: "ga",
    head: "が",
    image: "これだ！と指さす",
    core: "Pointing: this one!",
    body: "が picks out one thing as the subject — often something new, or the answer to 'who?' or 'what?'. It points, where は only sets a topic.",
    examples: [
      { jp: "雨(あめ)が降(ふ)っています。", en: "It's raining." },
      { jp: "だれが来(き)ましたか。", en: "Who came?" },
    ],
    svg: "<circle cx=\"34\" cy=\"60\" r=\"11\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"62\" cy=\"60\" r=\"11\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"118\" cy=\"60\" r=\"11\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"90\" cy=\"60\" r=\"11\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M90 14 L90.0 37.2\" stroke=\"#233d30\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M90 42 L85.9 35.1 L94.1 35.1Z\" fill=\"#233d30\"/>",
  },
  {
    id: "he",
    head: "へ",
    image: "あっちの方へ",
    core: "Heading that way",
    body: "へ shows direction — the way you're heading, not the exact spot you land. Feels a little more like a journey than に.",
    examples: [
      { jp: "日本(にほん)へ行(い)きたいです。", en: "I want to go to Japan." },
      { jp: "北(きた)へ向(む)かいます。", en: "I'm heading north." },
    ],
    svg: "<path d=\"M20 70 H140\" stroke=\"#f0e8d8\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"38\" cy=\"49\" r=\"6\" fill=\"#F2C9A0\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M29 66 C29 58 33 56 38 56 C43 56 47 58 47 66Z\" fill=\"#5b8a6f\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M54 46 L131.2 46.0\" stroke=\"#5b8a6f\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M136 46 L129.1 50.1 L129.1 41.9Z\" fill=\"#5b8a6f\"/><path d=\"M100 30 h28 M108 22 h20\" stroke=\"#5b8a6f\" stroke-width=\"2\" stroke-dasharray=\"3 5\" stroke-linecap=\"round\"/>",
  },
  {
    id: "kara",
    head: "から",
    image: "ここからスタート",
    core: "The starting line",
    body: "から marks where something starts — a place, a time, or a reason things grew out of.",
    examples: [
      { jp: "9時(じ)から仕事(しごと)です。", en: "Work starts at 9." },
      { jp: "東京(とうきょう)から来(き)ました。", en: "I came from Tokyo." },
    ],
    svg: "<path d=\"M20 70 H140\" stroke=\"#f0e8d8\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M34 26 V72\" stroke=\"#233d30\" stroke-width=\"3\"/><path d=\"M34 26 h18 l-4 6 l4 6 h-18\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M42 56 L127.2 56.0\" stroke=\"#5b8a6f\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M132 56 L125.1 60.1 L125.1 51.9Z\" fill=\"#5b8a6f\"/>",
  },
  {
    id: "made",
    head: "まで",
    image: "ここまで",
    core: "Up to the finish line",
    body: "まで marks how far something goes — until this time, as far as this place. Pair it with から for a whole stretch.",
    examples: [
      { jp: "夜(よる)まで勉強(べんきょう)しました。", en: "I studied until night." },
      { jp: "駅(えき)まで歩(ある)きます。", en: "I'll walk to the station." },
    ],
    svg: "<path d=\"M20 70 H140\" stroke=\"#f0e8d8\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M26 56 L113.2 56.0\" stroke=\"#5b8a6f\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M118 56 L111.1 60.1 L111.1 51.9Z\" fill=\"#5b8a6f\"/><path d=\"M126 26 V72\" stroke=\"#233d30\" stroke-width=\"3\"/><rect x=\"126\" y=\"26\" width=\"7\" height=\"7\" fill=\"#25302b\"/><rect x=\"133\" y=\"26\" width=\"7\" height=\"7\" fill=\"#fff\"/><rect x=\"126\" y=\"33\" width=\"7\" height=\"7\" fill=\"#fff\"/><rect x=\"133\" y=\"33\" width=\"7\" height=\"7\" fill=\"#25302b\"/>",
  },
  {
    id: "to",
    head: "と",
    image: "いっしょに",
    core: "Together, hand in hand",
    body: "と joins things as a complete set (A and B), or brings a partner along (with someone).",
    examples: [
      { jp: "友達(ともだち)と映画(えいが)を見(み)ました。", en: "I watched a movie with a friend." },
      { jp: "パンと卵(たまご)を買(か)いました。", en: "I bought bread and eggs." },
    ],
    svg: "<circle cx=\"62\" cy=\"57\" r=\"6\" fill=\"#F2C9A0\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 74 C53 66 57 64 62 64 C67 64 71 66 71 74Z\" fill=\"#5b8a6f\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"98\" cy=\"57\" r=\"6\" fill=\"#F2C9A0\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M89 74 C89 66 93 64 98 64 C103 64 107 66 107 74Z\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M70 62 C76 56 84 56 90 62\" fill=\"none\" stroke=\"#F2C9A0\" stroke-width=\"4\" stroke-linecap=\"round\"/>",
  },
  {
    id: "mo",
    head: "も",
    image: "これも仲間",
    core: "Add one more to the group",
    body: "も adds something to what was already said: this one too. It takes the place of は, が and を.",
    examples: [
      { jp: "私(わたし)も行(い)きます。", en: "I'm going too." },
      { jp: "猫(ねこ)も好(す)きです。", en: "I like cats too." },
    ],
    svg: "<rect x=\"20\" y=\"44\" width=\"28\" height=\"28\" rx=\"5\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"54\" y=\"44\" width=\"28\" height=\"28\" rx=\"5\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"104\" y=\"44\" width=\"28\" height=\"28\" rx=\"5\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M90 58 h8 M94 54 v8\" stroke=\"#233d30\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M14 36 H88 V78 H14Z\" fill=\"none\" stroke=\"#5b8a6f\" stroke-width=\"2\" stroke-dasharray=\"5 4\" rx=\"6\"/>",
  },
  {
    id: "no",
    head: "の",
    image: "AのなかのB",
    core: "B that belongs to A",
    body: "の ties two nouns: the second one sits inside the first — its owner, its kind, its place.",
    examples: [
      { jp: "母(はは)の車(くるま)", en: "my mother's car" },
      { jp: "日本語(にほんご)の本(ほん)", en: "a Japanese book" },
    ],
    svg: "<circle cx=\"80\" cy=\"46\" r=\"34\" fill=\"#e8efe7\" stroke=\"#5b8a6f\" stroke-width=\"2\"/><rect x=\"66\" y=\"36\" width=\"28\" height=\"22\" rx=\"5\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"80\" y=\"22\" text-anchor=\"middle\" font-size=\"11\" fill=\"#233d30\" font-weight=\"700\">A</text><text x=\"80\" y=\"51\" text-anchor=\"middle\" font-size=\"11\" fill=\"#fff\" font-weight=\"700\">B</text>",
  },
  {
    id: "teiru",
    head: "ている",
    image: "ずっと続いている",
    core: "A state that keeps going",
    body: "〜ている shows something in progress, or a state that stays after it happened — the door is open, I'm married, it's raining.",
    examples: [
      { jp: "今(いま)、本(ほん)を読(よ)んでいます。", en: "I'm reading a book now." },
      { jp: "窓(まど)が開(あ)いています。", en: "The window is open." },
    ],
    svg: "<path d=\"M20 50 H140\" stroke=\"#f0e8d8\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"50\" r=\"7\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M40 50 H126\" stroke=\"#5b8a6f\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M130 50 h4 M138 50 h2\" stroke=\"#5b8a6f\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M112 30 V70\" stroke=\"#233d30\" stroke-width=\"2\" stroke-dasharray=\"3 4\"/><circle cx=\"112\" cy=\"50\" r=\"5\" fill=\"#fff\" stroke=\"#233d30\" stroke-width=\"2\"/>",
  },
  {
    id: "teshimau",
    head: "てしまう",
    image: "もう戻れない",
    core: "Done — no going back",
    body: "〜てしまう says an action is fully done and can't be undone. Often it carries a feeling: oops, or a little regret.",
    examples: [
      { jp: "ケーキを全部(ぜんぶ)食(た)べてしまいました。", en: "I ended up eating the whole cake." },
      { jp: "電車(でんしゃ)に遅(おく)れてしまった。", en: "I missed the train (oops)." },
    ],
    svg: "<rect x=\"20\" y=\"30\" width=\"34\" height=\"34\" rx=\"6\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"106\" y=\"30\" width=\"34\" height=\"34\" rx=\"6\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M114 47 l6 6 l12 -12\" stroke=\"#fff\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M60 38 L95.2 38.0\" stroke=\"#233d30\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M100 38 L93.1 42.1 L93.1 33.9Z\" fill=\"#233d30\"/><path d=\"M100 62 C88 76 72 76 62 64\" fill=\"none\" stroke=\"#5b8a6f\" stroke-width=\"2.4\" stroke-dasharray=\"4 4\"/><path d=\"M76 64 l10 10 M86 64 l-10 10\" stroke=\"#e0915c\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
  },
  {
    id: "tara",
    head: "たら",
    image: "Aになったら、B",
    core: "Once A happens, then B",
    body: "〜たら sets a condition: when (or if) A comes true, B follows. A has to happen first.",
    examples: [
      { jp: "家(いえ)に帰(かえ)ったら、電話(でんわ)します。", en: "I'll call when I get home." },
      { jp: "雨(あめ)が降(ふ)ったら、行(い)きません。", en: "If it rains, I won't go." },
    ],
    svg: "<rect x=\"18\" y=\"34\" width=\"44\" height=\"30\" rx=\"8\" fill=\"#f0e8d8\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"40\" y=\"54\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"700\" fill=\"#233d30\">A</text><path d=\"M68 49 L87.2 49.0\" stroke=\"#5b8a6f\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M92 49 L85.1 53.1 L85.1 44.9Z\" fill=\"#5b8a6f\"/><rect x=\"98\" y=\"34\" width=\"44\" height=\"30\" rx=\"8\" fill=\"#e0915c\" stroke=\"#25302b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"120\" y=\"54\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"700\" fill=\"#fff\">B</text><path d=\"M30 26 l4 4 l8 -8\" stroke=\"#5b8a6f\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/>",
  },
];

/** The card for a day (YYYY-MM-DD on the learner's clock): one a day, in turn. */
export function coreImageFor(day: string): CoreImage {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  const i = ((n % CORE_IMAGES.length) + CORE_IMAGES.length) % CORE_IMAGES.length;
  return CORE_IMAGES[Number.isFinite(i) ? i : 0];
}
