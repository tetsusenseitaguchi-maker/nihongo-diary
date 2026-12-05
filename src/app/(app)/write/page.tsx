"use client";

import { useState, useEffect, useRef, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import dynamicLoad from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui";
import { Icon } from "@/components/icons";
import { Attachments, type AttachmentsHandle } from "@/components/Attachments";
import { CorrectionResult } from "@/components/CorrectionResult";
import { CorrectionTopBlock } from "@/components/CorrectionTopBlock";
import { RecheckResult } from "@/components/RecheckResult";
import { PublicToggle } from "@/components/PublicToggle";
import { Furigana } from "@/components/Furigana";
import { Bilingual } from "@/components/Bilingual";
import { templates, sampleDraft } from "@/lib/mock-data";
import type { Level, CorrectionStyle, Correction, DiaryPlace, MistakeItem, RecheckResult as RecheckResultData } from "@/lib/types";
import { GrammarReviewCard } from "@/components/GrammarReviewCard";
import { WritingPromptCard } from "@/components/WritingPromptCard";
import { TrainDiagram } from "@/components/TrainDiagram";
import { HintsSection } from "@/components/HintsSection";
import { SavedWordsRow, type SavedWord } from "@/components/SavedWordsRow";
import { SaveCelebration } from "@/components/SaveCelebration";
import { ObieReaction } from "@/components/ObieReaction";
import { GuidedWriter } from "@/components/GuidedWriter";
import { CorrectionWait } from "@/components/CorrectionWait";
import { ObiePhoto } from "@/components/ObiePhoto";
import { ObieQuiz } from "@/components/ObieQuiz";
import { DiaryComplete } from "@/components/DiaryComplete";
import { WriteBuddy } from "@/components/WriteBuddy";
import { WordLookup } from "@/components/WordLookup";
import { setDraftInProgress } from "@/lib/push-tap";
import { DictationLink } from "@/components/DictationLink";
import { ShadowingStep, type ShadowingOutcome } from "@/components/ShadowingStep";
import { shadowingLimitFor } from "@/lib/shadowing-limits";
import { hasDictation, pickSentence } from "@/lib/dictation";
import { currentStreak } from "@/lib/streak";
import type { UsedExpression } from "@/lib/learned-display";
import { promptForDate, randomPromptExcept, randomPromptInTheme, type WritingPrompt } from "@/lib/writing-prompts";
import { RECHECK_LIMITS } from "@/lib/recheck-limits";
import { limitsFor, normalizePlan, PLAN_LABELS, PLAN_LIMITS, type Plan } from "@/lib/plans";
import { PRESET_TAGS, PRESET_TAG_KEYS } from "@/lib/tags";
import { useLocale, useT } from "@/contexts/locale";
import { toKana } from "wanakana";
import { todayInTZ, previousDay, getClientTZ } from "@/lib/date-tz";
import { normalizeRubyText } from "@/lib/furigana";
import { parseCorrectionPayload, correctionToDbColumns } from "@/lib/correction-payload";
// Safe from a Client Component: plan-visibility.ts imports nothing, so this
// pulls in no SDK. That is the reason it is not in lib/stripe.ts.
import { isProEnabled } from "@/lib/plan-visibility";

const DiaryMapPicker = dynamicLoad(
  () => import("@/components/DiaryMapPicker").then((m) => m.DiaryMapPicker),
  {
    ssr: false,
    loading: () => <div className="h-72 animate-pulse rounded-2xl bg-mint/30" />,
  }
);

// Max rechecks allowed per corrected diary entry (ephemeral, client-only —
// resets when a fresh correction is run). No plan/billing/usage-counter involved.
const RECHECK_LIMIT = 3;
/** How long a blank page sits untouched before Obie offers to help. */
const NUDGE_AFTER_MS = 20_000;
/** localStorage key for the romaji → kana switch. */
const ROMAJI_KEY = "nihongo-diary-romaji";

/**
 * How full the entry has to be before the counter starts showing the cap.
 *
 * A fraction, not a character count, so it follows PLAN_LIMITS wherever that
 * goes and reads the same for Free (300 → 240) and paid (500 → 400). Nothing
 * here changes what is allowed; the cap is enforced exactly as before, in
 * api/correct and by `overLimit` below. This only decides when the number
 * stops being private.
 *
 * ── Why 80% ──────────────────────────────────────────────────────────────
 * Measured, not guessed. word-lookup-limits.ts records the production shape
 * of a Free diary: the median is 67 characters and the 90th percentile is
 * 169, against a 300 cap. 240 sits well past both, so the great majority of
 * diaries — including nine in ten Free ones — never see a denominator at all,
 * and the ones that do are genuinely heading for the wall.
 *
 * The runway matters as much as the rarity: 60 characters left on Free is
 * about three sentences, enough to finish the thought rather than have the
 * buttons go dead mid-word. 85% would leave two, which is tight.
 */
const CHAR_COUNTER_REVEAL_RATIO = 0.8;

const levels: Level[] = ["N5", "N4", "N3", "Natural"];
const styles: CorrectionStyle[] = ["Light", "Natural", "Native"];
const styleJP: Record<CorrectionStyle, string> = {
  Light: "ていねい",
  Natural: "です・ます体",
  Native: "ナチュラル",
};
/**
 * The days a diary can be filed under, in the order they are drawn.
 *
 * Yesterday and no further. Two buttons is the whole feature: it covers the
 * learner who wrote at 01:00 and the one who forgot until the next morning,
 * which is what people actually ask for, and it is small enough that no
 * server-side check is worth the timezone risk of adding one (see dateChoice).
 * A free date picker would be a different feature with a different answer.
 */
const DATE_CHOICES = [
  { key: "today", labelKey: "write.dateToday" },
  { key: "yesterday", labelKey: "write.dateYesterday" },
] as const;

const DEFAULT_MOODS = ["😊 Happy", "🙂 Okay", "😌 Calm", "😴 Tired", "😣 Tough"];
const DEFAULT_WEATHERS = ["☀️ Sunny", "☁️ Cloudy", "🌧️ Rainy"];

/**
 * Starters for a diary that begins with a photo: what is in it, where it
 * was, when it was. Same 漢字(かな) notation as `templates` in mock-data,
 * and stripped the same way before insertion. Learning content — never
 * translated.
 */
const PHOTO_STARTERS = [
  "この写真(しゃしん)は、",
  "ここは、",
  "この日(ひ)は、",
];

const tips = [
  { jp: "使(つか)った単語(たんご)をチェックしよう", en: "Check the words you used" },
  { jp: "文(ぶん)のつながりを意識(いしき)しよう", en: "Notice how your sentences connect" },
  { jp: "自分(じぶん)の気持(きも)ちを書(か)こう", en: "Write how you feel" },
];

/**
 * First-paint fallback for the notebook header only.
 *
 * ⚠️ Browser timezone, NOT the user_tz cookie — so this can be a day off from
 * the date a diary is actually filed under. That was harmless while the header
 * was decoration, but it now names the date the 今日/昨日 toggle will save, and
 * a header that names the wrong day is worse than no header. Everything after
 * the first paint uses todayLocal (todayInTZ(getClientTZ())); this covers only
 * the render before that effect has run, so the line is never blank.
 */
function todayISO() {
  return new Date().toLocaleDateString("en-CA");
}

// getClientTZ moved to lib/date-tz.ts — the daily recap overlay needs the
// same answer to "what is today", and a second copy is how two answers start.
// Imported above; behaviour unchanged.

/**
 * 「保存した表現を日記で使えたか」の照合を投げるだけの関数。
 *
 * 日記保存のおまけなので、保存の成否には絶対に影響させない。そのために:
 *   ・await しない（呼び出し側の保存フローを1msも待たせない）
 *   ・.catch(() => {}) で reject を握りつぶす（unhandled rejection も出さない）
 *   ・全体を try/catch で包む（fetch 自体が同期的に投げても外に出さない）
 * つまりこの関数は throw もしないし reject もしない。だから呼び出し側の
 * try ブロックの外に置ける（置いている）。
 *
 * keepalive: true — handleJustSave / handleSeekPeerCorrection は直後に
 * router.push で遷移する。SPA 遷移なら通常はリクエストが生き残るが、
 * ハードナビゲーションやタブを閉じた場合に落ちるのを防ぐ。
 *
 * onResult は「使えた」演出を出すためだけの任意のフック。渡しても
 * 上の3点は変わらない — await しないので保存フローは待たされず、
 * 失敗しても呼ばれないだけで、例外は外に出ない。演出を出す画面
 * （handleCorrect / handleSave）だけが渡す。保存後すぐ router.push で
 * 離れる経路は渡さない — 表示する画面がもう無い。
 *
 * /api/learned/scan は失敗しても 200 + { ok: false } を返す設計なので、
 * ok を見てから呼ぶ。呼ばれなければ演出が出ないだけで、記録は
 * サーバー側で完了している。
 */
interface ScanResponse {
  ok?: boolean;
  used?: { id: string; word: string; matchedText: string; useCount: number }[];
  graduated?: string[];
}

function scanLearnedInBackground(
  diaryEntryId: string,
  onResult?: (result: ScanResponse) => void,
): void {
  try {
    void fetch("/api/learned/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ diaryEntryId }),
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ScanResponse | null) => {
        if (data?.ok && onResult) onResult(data);
      })
      .catch(() => {});
  } catch {
    /* 何もしない — 保存はすでに成功している */
  }
}

function jpDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

function Selector({
  label,
  value,
  onClick,
}: {
  label: string;
  value: string;
  onClick: () => void;
}) {
  // The value flips in when it changes — not on first paint.
  const first = useRef(value);
  const changed = first.current !== value;
  // One small chip per setting, all four in a row: they used to be four
  // tall boxes in a 2×2 grid that took most of a phone screen under the
  // editor. The label stays (as a quiet prefix) so it is clear what each
  // chip changes; tapping cycles the value as before.
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${value}`}
      className="press-in inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-sm transition-colors hover:border-moss"
    >
      <span className="text-xs text-muted">{label}</span>
      <span key={value} className={`font-semibold text-pine ${changed ? "value-flip" : ""}`}>{value}</span>
      <span aria-hidden className="text-[10px] text-muted">▾</span>
    </button>
  );
}

export default function WritePage() {
  const [date] = useState(todayISO());
  /**
   * Which day this diary is being written for.
   *
   * An offset, deliberately not a "YYYY-MM-DD" fixed at mount. saveEntry resolves
   * it against todayInTZ() at submission time, which is what keeps the existing
   * across-midnight rule intact: someone who starts at 23:50 and submits at 00:05
   * files under the day they submitted, and "yesterday" stays one day behind that
   * — not one day behind whenever the page happened to open.
   *
   * Yesterday only. There is no server-side check on diary_date and there
   * deliberately isn't one: a DB constraint would have to compare against
   * current_date, which is UTC, and that is the same timezone trap streak.ts:18-24
   * warns about. A two-button client toggle cannot express a date worth
   * defending against — backdating one day gains the learner nothing.
   */
  const [dateChoice, setDateChoice] = useState<"today" | "yesterday">("today");
  const [tags, setTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState("");
  const [text, setText] = useState("");
  const [level, setLevel] = useState(1);
  const [style, setStyle] = useState(1);

  // Prefill from /write?starter=... (e.g. when coming from a template)
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("starter");
    if (s) setText((prev) => (prev ? prev : s));
  }, []);

  // Tell the push-tap handler (PushRegistrar, in the layout) whether there
  // is a sentence here to lose. While there is, a tapped notification does
  // not navigate away — see lib/push-tap.ts. Cleared on unmount.
  useEffect(() => {
    setDraftInProgress(text.trim().length > 0);
    return () => setDraftInProgress(false);
  }, [text]);

  // Detect Capacitor native iOS shell — upgrade CTAs are hidden inside the app store build
  useEffect(() => {
    type CapWindow = Window & { Capacitor?: { isNativePlatform?: () => boolean } };
    if ((window as CapWindow).Capacitor?.isNativePlatform?.()) {
      setIsIosApp(true);
    }
  }, []);
  const [mood, setMood] = useState(0);
  const [weather, setWeather] = useState(0);
  const [result, setResult] = useState<Correction | null>(null);
  const [loading, setLoading] = useState(false);
  const [correctError, setCorrectError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
  const [justSaving, setJustSaving] = useState(false);
  const [justSaveError, setJustSaveError] = useState<string | null>(null);
  const [seekingPeer, setSeekingPeer] = useState(false);
  const [seekPeerError, setSeekPeerError] = useState<string | null>(null);
  // Armed state for the "load a sample" link, which overwrites the editor.
  // Only reachable when there is text to lose — see the control itself.
  const [confirmSample, setConfirmSample] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  // The chosen photo is shown inside the notebook, above the text, so the
  // notebook needs its own object URL for it. Attachments keeps one too, for
  // its card, but that card no longer renders the photo (hidePhotoPreview).
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  // Same reasoning for the two below: the chip that opens the picker is in
  // the notebook, so what the picker says back has to land in the notebook
  // too. Attachments still owns the validation and the shrink; it only
  // reports these out (hidePhotoError / onPhotoError / onPhotoPreparing).
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoPreparing, setPhotoPreparing] = useState(false);
  useEffect(() => {
    if (!photoFile) {
      setPhotoPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);
  const attachmentsRef = useRef<AttachmentsHandle>(null);
  const [places, setPlaces] = useState<DiaryPlace[]>([]);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showExtras, setShowExtras] = useState(false);
  // "Write with Obie" (GuidedWriter), open above the editor.
  const [showGuide, setShowGuide] = useState(false);
  // Obie's nudge: after a while on a blank page with nothing typed, he
  // offers to build a sentence together. Once per visit to the page, and
  // never once there is text, a photo, the guide or a result.
  const [nudge, setNudge] = useState(false);
  const nudgedRef = useRef(false);
  // Romaji → kana: for learners who read kana but have no Japanese keyboard.
  // "kyouha" becomes きょうは as it is typed, capitals become katakana
  // ("KOOHII" → コーヒー). Remembered on this device.
  const [romaji, setRomaji] = useState(false);
  useEffect(() => {
    try {
      setRomaji(window.localStorage.getItem(ROMAJI_KEY) === "1");
    } catch {
      // Private mode: stays off.
    }
  }, []);
  function toggleRomaji(on: boolean) {
    setRomaji(on);
    try {
      window.localStorage.setItem(ROMAJI_KEY, on ? "1" : "0");
    } catch {
      // ignore
    }
    requestAnimationFrame(() => editorRef.current?.focus());
  }
  const [grammarReview, setGrammarReview] = useState<MistakeItem | null>(null);
  // Today's writing prompt. Starts null and is filled in from an effect — the
  // choice depends on the user_tz cookie, which does not exist during SSR.
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null);
  const [partialCorrection, setPartialCorrection] = useState<{ corrected: string; natural: string } | null>(null);

  // Revise & recheck — lightweight follow-up flow, no correction credit consumed.
  const [reviseMode, setReviseMode] = useState(false);
  const [revisedText, setRevisedText] = useState("");
  const [rechecking, setRechecking] = useState(false);
  const [recheckError, setRecheckError] = useState<string | null>(null);
  const [recheckResult, setRecheckResult] = useState<RecheckResultData | null>(null);
  // Number of successful rechecks used for the current correction (resets on a new correction).
  // Paid plans are capped this way; Free is capped per calendar day instead — see recheckUsedToday.
  const [recheckCount, setRecheckCount] = useState(0);
  // Free only: rechecks already used today, read from usage_limits.recheck_count on mount.
  // Unlike recheckCount this does NOT reset when a new correction runs.
  const [recheckUsedToday, setRecheckUsedToday] = useState(0);
  // Set when /api/recheck returns 429 so Free users can be pointed at an upgrade.
  const [showRecheckUpgrade, setShowRecheckUpgrade] = useState(false);

  // Words the learner saved and has not graduated yet. Two consumers: the
  // reminder row above the editor shows the first three, and the scan result
  // looks up readings here by id (see applyScanResult). Empty array is also the
  // "nothing saved" state; SavedWordsRow renders nothing.
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);

  // Saved expressions this diary actually used, filled in when the scan answers.
  // Only ever shown next to a correction result on this page.
  const [usedExpressions, setUsedExpressions] = useState<UsedExpression[]>([]);

  /**
   * Every local date this learner has written on, for the streak badge on the
   * result. Read once on mount and added to when today's diary saves, so the
   * badge can appear the moment the correction does without another round trip.
   *
   * diary_date only — the heaviest learner in production has 40 of them, the
   * median has one. Nothing is cached or counted in the database: see
   * lib/streak.ts for why a stored counter would be a trigger on profiles for
   * no gain.
   */
  const [writtenDates, setWrittenDates] = useState<Set<string>>(new Set());

  /**
   * Today, in the learner's own timezone. Kept in state rather than computed
   * during render for the same reason the prompt is: getClientTZ() reads
   * document.cookie, and a render-time value would differ between the server
   * markup and the client. Null until the effect below runs, which is the
   * signal not to draw the streak yet.
   */
  const [todayLocal, setTodayLocal] = useState<string | null>(null);

  /**
   * The editor itself, so a looked-up word can land where the learner is
   * typing rather than at the end of what they wrote.
   */
  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  /**
   * Drop a word in at the cursor.
   *
   * Plain Japanese only — the reading stays on screen in the lookup row and
   * never enters the text. original_text is what /api/correct reads, and ruby
   * markup inside it would be the learner's own writing with something else
   * mixed into it.
   *
   * Focus and caret are restored after the state update so typing continues
   * from just after the inserted word, which is the only place it can sensibly
   * continue from. Falls back to appending when the editor has never been
   * focused and there is no selection to speak of.
   */
  function insertAtCursor(insert: string) {
    const el = editorRef.current;
    if (!el) {
      setText((prev) => prev + insert);
      return;
    }
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    const next = el.value.slice(0, start) + insert + el.value.slice(end);
    setText(next);
    const caret = start + insert.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  }

  useEffect(() => {
    const blank = text.length === 0 && !photoFile && !showGuide && !result;
    if (!blank) {
      setNudge(false);
      return;
    }
    if (nudgedRef.current) return;
    const id = window.setTimeout(() => {
      nudgedRef.current = true;
      setNudge(true);
    }, NUDGE_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [text, photoFile, showGuide, result]);

  // Reading the corrected sentence aloud. "pending" holds the explanation and
  // everything under it back until the learner has either recorded or skipped;
  // it resets to "pending" with every new correction.
  const [shadowOutcome, setShadowOutcome] = useState<ShadowingOutcome>("pending");
  // Recordings already made today, read from shadowing_usage on mount. Its own
  // table, nothing to do with usage_limits — see
  // supabase/add-shadowing-limit.sql.
  //
  // Nothing gates on this any more: every plan is unlimited (shadowing-limits.ts),
  // so shadowRemaining is always null and this count is not consulted. The read
  // and the state stay because putting a cap back is one line in that file, and
  // this is the half of it that would have to be rebuilt otherwise.
  const [shadowUsedToday, setShadowUsedToday] = useState(0);

  // Plan + usage
  const [plan, setPlan] = useState<Plan>("free");
  const [usedToday, setUsedToday] = useState(0);
  // True when running inside the Capacitor iOS native app — suppress paid upgrade CTAs
  const [isIosApp, setIsIosApp] = useState(false);
  const router = useRouter();
  const t = useT();
  const { locale } = useLocale();
  const moods = (t("write.moods") || DEFAULT_MOODS.join("|")).split("|");
  const weathers = (t("write.weathers") || DEFAULT_WEATHERS.join("|")).split("|");

  const limits = limitsFor(plan);
  const remaining = Math.max(0, limits.corrections - usedToday);

  // Recheck allowance. Free is capped per calendar day and enforced server-side
  // by try_use_recheck(); paid plans keep the existing per-correction cap and
  // never hit the RPC, so their behaviour here is unchanged.
  const isFreePlan = plan === "free";
  const recheckLimit = isFreePlan ? RECHECK_LIMITS.free : RECHECK_LIMIT;
  const recheckUsed = isFreePlan ? recheckUsedToday : recheckCount;
  const recheckLeft = Math.max(0, recheckLimit - recheckUsed);
  const recheckExhausted = recheckLeft <= 0;

  // Recordings left today. null = unlimited, which is now every plan including
  // Free — nothing reaches try_use_shadowing, so shadowUsedToday stays 0 and is
  // not consulted.
  const shadowLimit = shadowingLimitFor(plan);
  const shadowRemaining = shadowLimit === null ? null : Math.max(0, shadowLimit - shadowUsedToday);

  /**
   * The date this diary will be filed under, resolved for display.
   *
   * Null until the timezone is known, which the header reads as "keep showing
   * the first-paint fallback". The save paths do NOT use this — they resolve
   * the same offset again at submission time, on purpose (see dateChoice).
   */
  const targetDate = todayLocal
    ? (dateChoice === "yesterday" ? previousDay(todayLocal) : todayLocal)
    : null;

  /**
   * The date to write into diary_date, read fresh at the moment of saving.
   *
   * Deliberately not targetDate: that one is derived from todayLocal, which was
   * fixed when the page mounted. Both save paths call this instead so a session
   * that crosses midnight files under the day it submitted — the rule the
   * comment in saveEntry has always described — with the toggle applied on top.
   */
  function resolveDiaryDate(): string {
    const base = todayInTZ(getClientTZ());
    return dateChoice === "yesterday" ? previousDay(base) : base;
  }

  /**
   * The toggle is frozen while anything is in flight. Every one of these ends in
   * a save, and a date that can still change between pressing 添削する and the
   * insert landing is a date nobody can be sure of — including the learner, who
   * has already looked away from the header by then.
   */
  const dateLocked = loading || saving || justSaving || seekingPeer;

  /**
   * The streak to show on the result, the day being written included.
   *
   * That day is added to the set rather than waited for: the learner has just
   * written it, and the auto-save that follows a correction may still be in
   * flight. Counting it only after savedEntryId lands would make the badge
   * flicker in on a delay, and the one thing it must not do is arrive late to
   * the moment it is celebrating.
   *
   * ⚠️ targetDate, NOT todayLocal. Adding today unconditionally credits a day
   * the learner did not write, and it is wrong in both directions:
   *
   *   · Inflated — they already have yesterday and are writing a second diary
   *     for it. {yesterday, today} walks two days and reads 2; the honest
   *     answer is 1, because today is still empty.
   *   · Deflated, and worse — their last diaries were two and three days ago,
   *     and filling in yesterday closes the gap. {D-2, D-3, today} stops at
   *     today and reads 1, hiding a run of 3.
   *
   * The badge exists to be believed, and 1 shown to someone who just earned 3
   * is the version that costs something.
   *
   * The second argument stays todayLocal — the walk starts from the real today
   * either way, and streak.ts's grace (start from yesterday when today is empty)
   * is what makes a backfilled yesterday come out right. streak.ts itself is
   * untouched; this is only what gets handed to it.
   *
   * 0 until the timezone is known (todayLocal null on the first paint), which
   * CorrectionTopBlock reads as "draw nothing".
   */
  const streakDays = todayLocal && targetDate
    ? currentStreak(new Set([...writtenDates, targetDate]), todayLocal)
    : 0;

  // No natural version means there is nothing to read aloud — a correction that
  // came back without one, which CorrectionResult also renders around. The step
  // is not shown and, crucially, the gate is open from the start: a blank card
  // must never be able to hold the explanation back.
  const shadowReady = Boolean(result?.natural);
  const shadowOpen = !shadowReady || shadowOutcome !== "pending";

  /**
   * The one sentence the day turns on.
   *
   * pickSentence() rather than the whole natural version, and it is the same
   * call the dictation page makes on the same string — natural_japanese is
   * stored verbatim (correction-payload.ts:338), so today's sentence here and
   * tomorrow's sentence there are character-for-character identical. That is
   * what keeps the day inside one synthesis: /api/tts keys its cache on the
   * SSML, so listening, reading aloud, and both dictations all resolve to a
   * single clip, and only the first of them reaches the counter.
   *
   * Falls back to the whole natural version when nothing in it is gradable —
   * unreadable kanji, or every sentence too long or too short (lib/dictation.ts
   * isGradable). There is no dictation for those diaries either, so there is
   * nothing for this to agree with, and one synthesis still covers the day.
   */
  const shadowSentence = result?.natural
    ? pickSentence(result.natural) ?? result.natural
    : "";

  useEffect(() => {
    // Pick today's prompt here rather than during render: getClientTZ() reads
    // document.cookie, and a render-time choice would differ between the SSR
    // markup and the client (hydration mismatch). Runs before the auth check
    // below so the prompt shows even while the session is still loading.
    setPrompt(promptForDate(todayInTZ(getClientTZ())));
    setTodayLocal(todayInTZ(getClientTZ()));
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const today = todayInTZ(getClientTZ());
      const [{ data: prof }, { data: usage }, { data: shadowUsage }, { data: reviewRow }, { data: dateRows }, { data: savedWordRows }] = await Promise.all([
        supabase.from("profiles").select("plan").eq("id", user.id).single(),
        supabase.from("usage_limits").select("correction_count, recheck_count").eq("user_id", user.id).eq("usage_date", today).maybeSingle(),
        // Its own table, deliberately not a column on usage_limits: that one
        // has insert and update policies, so a client can write its counts
        // back. shadowing_usage only grants select, which is exactly what this
        // read needs and nothing more. No row yet means nothing used today.
        supabase.from("shadowing_usage").select("shadowing_count").eq("user_id", user.id).eq("usage_date", today).maybeSingle(),
        supabase.from("diary_entries").select("grammar_focus").eq("user_id", user.id).not("grammar_focus", "is", null).lt("diary_date", today).order("diary_date", { ascending: false }).limit(1).maybeSingle(),
        // Saved words for the reminder row above the editor. Added to this
        // existing Promise.all rather than as its own request or a call to
        // /api/vocabulary — it rides along with queries already in flight.
        // Unfinished words only, closest to graduating first. nullsFirst: false
        // because the deployed use_count column's nullability is unverified and
        // Postgres sorts NULLs first on DESC, which would put untouched words
        // ahead of the nearly-graduated ones.
        // Local dates written on, for the streak badge. diary_date alone, and
        // no date filter: a 400-day window would cap the number it can show,
        // and the whole table is 1,071 rows across every user.
        supabase.from("diary_entries").select("diary_date").eq("user_id", user.id),
        supabase
          .from("vocabulary_entries")
          .select("id, word, reading, use_count")
          .eq("user_id", user.id)
          .eq("entry_type", "word")
          .is("graduated_at", null)
          // No limit: the row below only shows the first three, but the scan
          // result needs to look up a reading for ANY word it matched, which
          // may be further down the list. id/word/reading/use_count is a tiny
          // payload even for a heavy saver.
          .order("use_count", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false }),
      ]);
      setPlan(normalizePlan(prof?.plan));
      setUsedToday(usage?.correction_count ?? 0);
      setRecheckUsedToday(usage?.recheck_count ?? 0);
      setShadowUsedToday(shadowUsage?.shadowing_count ?? 0);
      if (reviewRow?.grammar_focus) setGrammarReview(reviewRow.grammar_focus as MistakeItem);
      if (savedWordRows) setSavedWords(savedWordRows as SavedWord[]);
      if (dateRows) {
        setWrittenDates(new Set((dateRows as { diary_date: string }[]).map((r) => r.diary_date)));
      }
    })();
  }, []);


  /**
   * scan のレスポンスを、そのまま描ける形に整えて state に入れる。
   *
   * ここでやっているのは2つだけ:
   *   ・reading の補完 — scan は読みを返さない。返させると scan ルートの
   *     変更になるので、この画面が既に持っている単語リストから id で引く。
   *     引けなければ null で、その語はふりがな無しで出る（取りこぼし側）。
   *   ・graduated の付与 — レスポンスの graduated 配列は「この保存で
   *     ちょうど閾値に達した」id だけ。既に卒業済みの語は scan の候補から
   *     外れているので、ここに紛れ込むことはない。
   */
  function applyScanResult(result: ScanResponse) {
    const used = result.used ?? [];
    if (used.length === 0) return;

    const justGraduated = new Set(result.graduated ?? []);
    const readingById = new Map(savedWords.map((w) => [w.id, w.reading]));

    setUsedExpressions(
      used.map((u) => ({
        id: u.id,
        word: u.word,
        matchedText: u.matchedText,
        useCount: u.useCount,
        reading: readingById.get(u.id) ?? null,
        graduated: justGraduated.has(u.id),
      })),
    );
  }

  const len = text.trim().length;
  // How many optional extras are on this diary, for the folded row.
  const extrasCount = tags.length + (photoFile ? 1 : 0) + (audioFile ? 1 : 0) + places.length;
  const maxChars = limits.maxChars;
  const overLimit = len > maxChars;
  // Show the cap only once the entry is actually approaching it. Below this
  // the counter reports a plain number: a running "{len} / {max}" from the
  // first keystroke turns the plan's ceiling into a target to fill, which is
  // the opposite of what a 300-character cap on a 67-character median diary
  // means. The cap itself is untouched — see CHAR_COUNTER_REVEAL_RATIO.
  const showCharCap = len >= maxChars * CHAR_COUNTER_REVEAL_RATIO;

  async function handleCorrect() {
    if (!text.trim() || overLimit) return;
    setLoading(true);
    setCorrectError(null);
    setShowUpgrade(false);
    setSaveError(null);
    setResult(null);
    setPartialCorrection(null);
    setSavedEntryId(null);
    // A new correction is a new diary — clear the previous one's "used it"
    // panel so it cannot linger next to a result it has nothing to do with.
    setUsedExpressions([]);
    setRecheckCount(0); // fresh correction → recheck allowance resets to RECHECK_LIMIT
    // A new sentence to read aloud, so the step closes again. Note this does
    // NOT reset shadowUsedToday: the daily allowance is per learner, not per
    // correction, and a second diary on the same day cannot reopen it.
    setShadowOutcome("pending");
    try {
      const res = await fetch("/api/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          level: levels[level],
          style: styles[style],
        }),
      });

      // Error responses are still JSON (not streamed) — check ok first
      if (!res.ok) {
        const errData = await res.json().catch(() => ({})) as { error?: string; upgrade?: boolean };
        if (res.status === 429) {
          // Daily correction limit — show the friendly plan-specific banner, not a red error
          setShowUpgrade(true);
          setCorrectError(null);
          // Force remaining=0 so the button disables immediately (avoids repeated 429 clicks)
          setUsedToday(limits.corrections);
        } else {
          setCorrectError(errData?.error || "Correction failed. Please try again.");
          if (errData?.upgrade) setShowUpgrade(true);
        }
        setLoading(false);
        return;
      }

      // Read the plain-text stream and accumulate into a buffer
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let earlyShown = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        if (!earlyShown) {
          const corrected = extractField(buffer, "correctedJapaneseRuby");
          const natural   = extractField(buffer, "naturalJapaneseRuby");
          if (corrected && natural) {
            setPartialCorrection({ corrected, natural });
            earlyShown = true;
          }
        }
      }

      // Parse full JSON after stream completes
      const parsed = safeJson(buffer);
      if (!parsed) {
        setCorrectError(t("write.networkError"));
        setLoading(false);
        return;
      }
      setUsedToday((n) => n + 1);

      // One converter turns the model's JSON into a Correction, and it is the
      // only thing that decides which transform each field gets. See
      // @/lib/correction-payload — the table there has to name every field of
      // Correction, so a new one cannot be added without saying what it is.
      const correction: Correction = parseCorrectionPayload(parsed, text);

      setPartialCorrection(null);
      setResult(correction);
      setLoading(false);   // show result immediately; save happens next

      // Auto-save: diary is persisted as part of the correction flow
      setSaving(true);
      let autoSavedId: string | null = null;
      try {
        const id = await saveEntry(correction);
        autoSavedId = id;
        setSavedEntryId(id);
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : "Save failed");
      } finally {
        setSaving(false);
      }
      // 保存の try/catch/finally の外で投げる。保存が失敗した回は id が
      // null のままなので呼ばない。scanLearnedInBackground は throw も
      // reject もしないので、添削フロー側の catch を誤って踏むこともない。
      // 添削結果はこの時点で既に画面に出ているので、演出は少し遅れて
      // 現れる（日記が保存されるまで照合は走れないため、原理的にそうなる）。
      if (autoSavedId) scanLearnedInBackground(autoSavedId, applyScanResult);
    } catch {
      setCorrectError(t("write.networkError"));
      setLoading(false);
    }
  }

  // Core save logic — inserts the entry and returns its ID. Does NOT navigate.
  async function saveEntry(correction: Correction): Promise<string> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    // Compute diary_date at submission time using the same timezone as the streak
    // logic (layout.tsx / diary.ts). If the user writes across midnight their diary
    // is filed under the calendar day they actually submitted, not when they opened
    // the page. dateChoice is applied here, as an offset from that same moment, so
    // the across-midnight rule holds for 「昨日」 too.
    const diaryDate = resolveDiaryDate();

    // alternative_words is not in this insert: it is written by the separate
    // update further down, which is how this flow has always done it.
    const { alternative_words, ...correctionColumns } = correctionToDbColumns(correction);

    const { data, error } = await supabase
      .from("diary_entries")
      .insert({
        // Everything derived from the correction, with the transform each
        // column needs — shared with /api/correct-existing so the two writers
        // cannot drift again (they already had, over the diary title).
        ...correctionColumns,
        // Everything that is not:
        user_id: user.id,
        diary_date: diaryDate,
        tags,
        original_text: correction.original,
        level: levels[level],
        correction_style: styles[style],
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);

    let imagePath: string | null = null;
    let audioPath: string | null = null;

    if (photoFile) {
      const uploadFd = new FormData();
      uploadFd.append("photo", photoFile);
      uploadFd.append("entryId", data.id);
      const upRes = await fetch("/api/diary/upload-image", { method: "POST", body: uploadFd });
      if (!upRes.ok) {
        await supabase.from("diary_entries").delete().eq("id", data.id);
        const upData = await upRes.json().catch(() => ({}));
        throw new Error((upData as { error?: string }).error ?? "Photo upload failed");
      }
      const { path } = await upRes.json() as { path: string };
      imagePath = path;
    }

    if (audioFile) {
      const ext = audioFile.name.split(".").pop()?.toLowerCase() ?? "webm";
      const storagePath = `${user.id}/${data.id}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("diary-audio")
        .upload(storagePath, audioFile, { contentType: audioFile.type });
      if (upErr) {
        if (imagePath) await supabase.storage.from("diary-images").remove([imagePath]);
        await supabase.from("diary_entries").delete().eq("id", data.id);
        throw new Error(`Audio upload failed: ${upErr.message}`);
      }
      audioPath = storagePath;
    }

    if (imagePath || audioPath) {
      await supabase
        .from("diary_entries")
        .update({ image_path: imagePath, audio_path: audioPath })
        .eq("id", data.id);
    }

    if (places.length > 0) {
      await supabase.from("diary_places").insert(
        places.map((p) => ({
          diary_entry_id: data.id,
          user_id: user.id,
          lat: p.lat,
          lng: p.lng,
          place_name: p.name || null,
        }))
      );
    }

    if (alternative_words.length > 0) {
      supabase
        .from("diary_entries")
        .update({
          alternative_words,
        })
        .eq("id", data.id)
        .then(() => {});
    }

    await supabase.from("activity_feed").insert({
      user_id: user.id,
      activity_type: "wrote_diary",
      diary_entry_id: data.id,
      metadata: { diary_date: diaryDate, is_public: false },
    });

    return data.id;
  }

  // Save diary without running AI correction — does not consume any correction count.
  async function saveWithoutCorrection(opts?: { isPublic?: boolean; seekingPeerCorrection?: boolean }): Promise<string> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const diaryDate = resolveDiaryDate();

    const { data, error } = await supabase
      .from("diary_entries")
      .insert({
        user_id: user.id,
        diary_date: diaryDate,
        tags,
        original_text: text.trim(),
        level: levels[level],
        correction_style: styles[style],
        is_public: opts?.isPublic ?? false,
        seeking_peer_correction: opts?.seekingPeerCorrection ?? false,
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);

    // Same upload route as the correction path above, for the same reason: it
    // re-encodes through sharp, which strips EXIF — GPS included — and this is
    // the only save that can publish a diary outright (opts.isPublic), so it is
    // the last one that should have been sending raw camera files to a public
    // bucket. It was written three days before that route existed and never
    // caught up.
    if (photoFile) {
      const uploadFd = new FormData();
      uploadFd.append("photo", photoFile);
      uploadFd.append("entryId", data.id);
      const upRes = await fetch("/api/diary/upload-image", { method: "POST", body: uploadFd });
      if (!upRes.ok) {
        await supabase.from("diary_entries").delete().eq("id", data.id);
        const upData = await upRes.json().catch(() => ({}));
        throw new Error((upData as { error?: string }).error ?? "Photo upload failed");
      }
      const { path } = await upRes.json() as { path: string };
      await supabase.from("diary_entries").update({ image_path: path }).eq("id", data.id);
    }

    if (audioFile) {
      const ext = audioFile.name.split(".").pop()?.toLowerCase() ?? "webm";
      const storagePath = `${user.id}/${data.id}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("diary-audio")
        .upload(storagePath, audioFile, { contentType: audioFile.type });
      if (upErr) {
        await supabase.from("diary_entries").delete().eq("id", data.id);
        throw new Error(`Audio upload failed: ${upErr.message}`);
      }
      await supabase.from("diary_entries").update({ audio_path: storagePath }).eq("id", data.id);
    }

    if (places.length > 0) {
      await supabase.from("diary_places").insert(
        places.map((p) => ({
          diary_entry_id: data.id,
          user_id: user.id,
          lat: p.lat,
          lng: p.lng,
          place_name: p.name || null,
        }))
      );
    }

    await supabase.from("activity_feed").insert({
      user_id: user.id,
      activity_type: "wrote_diary",
      diary_entry_id: data.id,
      metadata: { diary_date: diaryDate, is_public: opts?.isPublic ?? false },
    });

    return data.id;
  }

  async function handleSeekPeerCorrection() {
    if (!text.trim() || overLimit || loading || seekingPeer || justSaving || saving) return;
    setSeekingPeer(true);
    setSeekPeerError(null);
    let savedId: string | null = null;
    try {
      savedId = await saveWithoutCorrection({ isPublic: true, seekingPeerCorrection: true });
      router.push(`/diary/${savedId}?saved=1`);
    } catch (err) {
      setSeekPeerError(err instanceof Error ? err.message : t("write.seekPeerError"));
    } finally {
      setSeekingPeer(false);
    }
    // 添削なしでも original_text は学習者自身の文なので、照合対象として
    // 正しい（AI の書き換えではない）。添削ありだけを対象にすると、
    // 添削回数を節約している人が永久に「使えた」を得られなくなる。
    // onResult は渡さない — 直後に router.push で離れるので、演出を
    // 出す画面がもう無い。記録はサーバー側で変わらず行われる。
    if (savedId) scanLearnedInBackground(savedId);
  }

  async function handleJustSave() {
    if (!text.trim() || overLimit || loading || justSaving || saving) return;
    setJustSaving(true);
    setJustSaveError(null);
    let savedId: string | null = null;
    try {
      savedId = await saveWithoutCorrection();
      router.push(`/diary/${savedId}?saved=1`);
    } catch (err) {
      setJustSaveError(err instanceof Error ? err.message : t("write.justSaveError"));
    } finally {
      setJustSaving(false);
    }
    if (savedId) scanLearnedInBackground(savedId);
  }

  // Manual save retry — only reachable when auto-save failed.
  async function handleSave() {
    if (!result || savedEntryId) return;
    setSaving(true);
    setSaveError(null);
    let savedId: string | null = null;
    try {
      savedId = await saveEntry(result);
      setSavedEntryId(savedId);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
    // 手動リトライでも添削結果は画面に出たままなので、演出を出す。
    if (savedId) scanLearnedInBackground(savedId, applyScanResult);
  }

  // Enter revise mode: prefill the editor with the learner's original text so
  // they can rewrite it and get lightweight follow-up feedback.
  function startRevise() {
    if (!result) return;
    setRevisedText(result.original || text);
    setRecheckResult(null);
    setRecheckError(null);
    setReviseMode(true);
  }

  function cancelRevise() {
    setReviseMode(false);
    setRecheckError(null);
  }

  // Recheck: send original + previous feedback + rewrite to /api/recheck.
  // Consumes NO correction credit — this never touches the usage counters.
  async function handleRecheck() {
    if (!result || !revisedText.trim() || rechecking) return;
    if (recheckExhausted) return; // allowance used up (per entry on paid, per day on Free)
    setRechecking(true);
    setRecheckError(null);
    setRecheckResult(null);
    setShowRecheckUpgrade(false);
    try {
      const res = await fetch("/api/recheck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalText: result.original || text,
          revisedText: revisedText.trim(),
          previousMistakes: result.mistakes,
          previousNatural: result.natural,
          level: levels[level],
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string; limit?: number };
        if (res.status === 429) {
          // Free plan used today's allowance. Pin the counter to the limit so
          // the button stays disabled instead of inviting another 429, and
          // offer the upgrade (suppressed inside the iOS app).
          setRecheckUsedToday(errData?.limit ?? RECHECK_LIMITS.free);
          setRecheckError(null);
          setShowRecheckUpgrade(true);
          return;
        }
        setRecheckError(errData?.error || t("write.networkError"));
        return;
      }
      const data = (await res.json()) as RecheckResultData;
      // Sanitize AI-generated <ruby> markup before it is shown (same as handleCorrect).
      setRecheckResult({
        fixed: (data.fixed ?? []).map((f) => ({ point: f.point ?? "", detail: f.detail ?? "" })),
        remaining: (data.remaining ?? []).map((r) => ({
          point: r.point ?? "",
          quoteRuby: normalizeRubyText(r.quoteRuby || ""),
          suggestionRuby: normalizeRubyText(r.suggestionRuby || ""),
          detail: r.detail ?? "",
        })),
        summary: data.summary ?? "",
        encouragementRuby: normalizeRubyText(data.encouragementRuby || ""),
      });
      // Count only successful rechecks — failures/network errors never consume the allowance.
      // Both counters advance: recheckCount caps paid plans per correction,
      // recheckUsedToday mirrors the server-side daily count used for Free.
      setRecheckCount((n) => n + 1);
      setRecheckUsedToday((n) => n + 1);
    } catch {
      setRecheckError(t("write.networkError"));
    } finally {
      setRechecking(false);
    }
  }

  function cycle(setter: (fn: (n: number) => number) => void, len: number) {
    setter((n) => (n + 1) % len);
  }

  return (
    <div className="space-y-6">
      {/* Mounts the moment the diary is stored and animates itself out. Keyed
          on the id so a second correction in the same session — which clears
          savedEntryId and sets it again — gets its own run rather than a node
          that has already finished playing. */}
      {savedEntryId && <SaveCelebration key={savedEntryId} />}
      {/* …and then answers what the diary was about (ObieReaction). */}
      {savedEntryId && <ObieReaction key={`r-${savedEntryId}`} text={text} />}
      {/* One quiet row: what this page is, and how many corrections are
          left today. The plan pill used to be its own full-width band
          above the notebook; on a phone that and the 3xl title pushed the
          editor most of a screen down. The upgrade link keeps exactly its
          old condition (never in the iOS app). */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-pine">
          <Furigana text="日記(にっき)を書(か)く" />
        </h1>
        <p className="flex flex-wrap items-center gap-x-2 text-xs">
          <span className="font-semibold text-pine">{t("write.planLabel", { plan: PLAN_LABELS[plan] })}</span>
          <span className={remaining > 0 ? "text-ink/70" : "font-semibold text-apricot"}>
            {remaining > 0
              ? t("write.correctionsLeft", { remaining, total: limits.corrections })
              : t("write.noCorrectionsLeft")}
          </span>
          {!isIosApp && plan === "free" && (
            <a href="/upgrade" className="font-semibold text-moss-600 hover:text-pine">
              {t("write.upgradeLink")}
            </a>
          )}
        </p>
      </div>

      {showUpgrade && (
        <div className="gloss-panel flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] p-4" style={{ ["--tint" as string]: "var(--color-tint-sand)" } as CSSProperties}>
          <p className="text-sm text-ink/80">
            {plan === "free" && t("write.limitReachedFree", {
              limit: limits.corrections,
              plusLimit: PLAN_LIMITS.plus.corrections,
            })}
            {/* A Plus learner is only offered Pro while Pro is on sale.
                limitReachedPlus ends "Pro gives you 25/day + AI review
                drills", which with Pro off sale is an offer that cannot be
                taken — and this message reaches someone who is already
                paying. limitReachedPro is the same sentence without the
                upsell ("used up 🌸 Resets tomorrow."), which is exactly what
                is wanted here; it is named for the plan it was written for,
                not for the only plan allowed to see it. */}
            {plan === "plus" && (isProEnabled()
              ? t("write.limitReachedPlus", {
                  limit: limits.corrections,
                  proLimit: PLAN_LIMITS.pro.corrections,
                })
              : t("write.limitReachedPro", { limit: limits.corrections }))}
            {(plan === "pro" || plan === "teacher_feedback") && t("write.limitReachedPro", {
              limit: limits.corrections,
            })}
          </p>
          {/* iOS native app: hide all paid upgrade CTAs (App Store policy) */}
          {!isIosApp && plan === "free" && (
            <a href="/upgrade" className="gloss-btn shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-cream hover:brightness-105">
              {t("write.upgradeToPlus")}
            </a>
          )}
          {/* …and the button with it. /upgrade has no Pro on it while the
              flag is off, so this was a CTA that landed a paying learner on a
              page offering them a cheaper plan. Nothing replaces it: a Plus
              learner at their daily limit has already bought what is for
              sale. */}
          {!isIosApp && plan === "plus" && isProEnabled() && (
            <a href="/upgrade" className="gloss-btn shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-cream hover:brightness-105">
              {t("write.upgradeToPro")}
            </a>
          )}
        </div>
      )}

      {grammarReview && !result && (
        <GrammarReviewCard item={grammarReview} />
      )}

      <div className="grid gap-6 lg:grid-cols-[1.55fr_0.85fr]">
        {/* Notebook */}
        {/* min-w-0: Attachments truncates the attached file's name, and an
            untruncatable one would set this grid item's minimum width — the
            same shape as the dashboard's Templates card. Phone camera names
            are long enough to reach it. */}
        <div className="min-w-0 space-y-4">
          <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper shadow-lift">
            {/* spiral binding */}
            <div className="spiral absolute inset-y-3 left-2 w-3" aria-hidden />
            {/* bookmark ribbon */}
            <div className="absolute right-7 top-0 h-12 w-7 rounded-b-md bg-pine" aria-hidden>
              <div className="absolute bottom-0 left-0 border-x-[14px] border-t-[8px] border-x-transparent border-t-cream" />
            </div>

            <div className="py-5 pl-8 pr-4 sm:py-6 sm:pl-9 sm:pr-6">
              {/* date */}
              {/*
                The header names the day this diary will be filed under, and the
                toggle under it is what chooses that day. Only one of the two
                spells the date out: repeating it on the buttons would give the
                same fact two places to drift apart. The buttons say 今日 / 昨日,
                the line above says which date that is.

                targetDate ?? date — targetDate is null for the one render before
                the timezone effect runs, and `date` (browser timezone) covers it
                so the line is never blank. See todayISO's comment for why the
                fallback is not good enough to keep past that first paint.

                Stacked rather than one row: at 375px the serif date is already
                ~170px of a ~315px content box, and the toggle beside it would
                wrap mid-control.
              */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 pr-10">
                <span className="font-serif text-lg font-bold text-pine">
                  {jpDate(targetDate ?? date)}
                </span>
                <div className="flex gap-1.5" role="group" aria-label={t("write.dateChoiceLabel")}>
                  {DATE_CHOICES.map((choice) => {
                    const active = dateChoice === choice.key;
                    return (
                      <button
                        key={choice.key}
                        type="button"
                        aria-pressed={active}
                        disabled={dateLocked}
                        onClick={() => setDateChoice(choice.key)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                          active
                            ? "bg-pine text-cream"
                            : "border border-line bg-paper text-ink/70 hover:border-moss hover:text-pine"
                        }`}
                      >
                        {t(choice.labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/*
                The prompt, out of the Hints band and directly above the editor.

                The band exists so the editor is not pushed down behind blocks
                of reading, and that reasoning survives intact — because the
                block it was written about is the train diagram, still inside
                it. Collapsed, this card is three lines: the label, the prompt,
                its English. Its own two disclosures keep the vocabulary and
                the model answer folded, so someone who already knows what to
                write still reads nothing. Nothing auto-expands here either.

                What the band could not do was be seen. The prompt is the one
                hint that answers "I do not know what to write about", and it
                was the hint nobody opened. It sits next to WordLookup now
                because the two are the same kind of help — the last things
                read before the cursor, both deliberately outside the fold.
              */}
              {/* Not while a photo is chosen: the photo is the prompt then,
                  and two answers to "what do I write about" is one too many. */}
              {showGuide && (
                <GuidedWriter onInsert={insertAtCursor} onClose={() => setShowGuide(false)} />
              )}

              {prompt && !photoFile && !showGuide && (
                <WritingPromptCard
                  prompt={prompt}
                  onAnother={() => setPrompt((p) => randomPromptExcept(p?.id))}
                  onTheme={(th) => setPrompt((p) => randomPromptInTheme(th, p?.id) ?? p)}
                />
              )}

              {/*
                Obie's line — directly above the cursor, only while the page
                is blank.

                This used to be a card at the top of the right rail, which on
                a desktop sits beside the editor and on a phone sits three
                cards below it (notebook → attachments → location → rail).
                The phone is where most diaries are written, so the one
                reassurance the app made before writing was, there, made after
                the correct button. Nothing else in the 1,131 keys says that a
                mistake is fine either: "one sentence" is said in six places,
                "wrong is okay" in none — and this is the only surface where
                the learner knows a correction is coming and has not yet typed.

                Gone once the first character lands. It is an encouragement
                for the blank page, not a caption for the diary, and someone
                who writes every day should meet it for a beat and not again
                until tomorrow. The rail card is removed rather than kept:
                6c7ab40 already ruled that the same reassurance twice on one
                page is noise, and this is that rule applied to its own card.

                Obie's face rather than the 🐾 glyph the rail card used: the
                words are his ("my job"), and a dog saying them reads as
                encouragement where a system note would read as instruction.

                The Japanese line stays in the TSX rather than moving into the
                catalogue — every ruby line in the app is written this way,
                because the Japanese is the thing being learned and does not
                change with the interface language. `write.obieNote.en` is the
                interface-language line beneath it.
              */}
              {/* 2026-12-02: Obie's 「まちがえて大丈夫…」 line is gone (Tetsu's call —
                  the prompt card above already says "write anything"). What
                  stays is the way in that is not a blank line: start with a
                  photo. Same picker and File state as before, and still only
                  while the page is blank. */}
              {nudge && (
                <div role="status" className="nudge-in mb-3 flex items-start gap-3 rounded-2xl border border-line bg-mint/50 p-3">
                  <ObiePhoto size={36} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-jp text-sm font-semibold text-pine">
                      <Furigana text="なにを書(か)くか、いっしょに考(かんが)える？" />
                    </p>
                    {locale !== "ja" && <p className="mt-0.5 text-xs text-muted">{t("guide.nudge")}</p>}
                    <button
                      type="button"
                      onClick={() => {
                        setNudge(false);
                        setShowGuide(true);
                      }}
                      className="press-in mt-2 inline-flex items-center gap-1.5 rounded-full bg-pine px-3.5 py-1.5 text-sm font-semibold text-cream"
                    >
                      <span aria-hidden>🐾</span>
                      {t("guide.open")}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNudge(false)}
                    aria-label={t("guide.close")}
                    className="-mr-1 -mt-1 rounded-full p-1.5 text-muted hover:text-pine"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Two ways in that are not a blank line: build a sentence with
                  Obie (GuidedWriter), or start from a photo. */}
              {!showGuide && (
                <div className="mb-2 flex flex-wrap gap-2" data-tour="write-guide">
                  {/* Not while the nudge is up: it carries the same button. */}
                  {!nudge && (
                  <button
                    type="button"
                    onClick={() => setShowGuide(true)}
                    className="press-in inline-flex items-center gap-1.5 rounded-full bg-pine px-3.5 py-1.5 text-sm font-semibold text-cream"
                  >
                    <span aria-hidden>🐾</span>
                    {t("guide.open")}
                  </button>
                  )}
                  {text.length === 0 && !photoFile && (
                    <button
                      type="button"
                      onClick={() => attachmentsRef.current?.openPhotoPicker()}
                      disabled={photoPreparing}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-sm font-semibold text-pine transition-colors hover:border-moss hover:bg-mint/60 disabled:opacity-60"
                    >
                      <Icon.camera className="h-3.5 w-3.5" />
                      {photoPreparing ? t("attach.preparingPhoto") : t("write.startWithPhoto")}
                    </button>
                  )}
                </div>
              )}

              {/*
                The chosen photo, in the notebook rather than in the
                attachments card. When the photo comes first it is what the
                sentence is about, so it sits where the prompt card sits —
                the last thing read before the cursor — with three starters
                that point at it (this photo / this place / this day). The
                starters go through insertAtCursor like the ones under the
                editor, for the reason documented there: a starter is as
                useful at the head of the second sentence as the first.

                The Japanese lines are learning content and stay in the TSX;
                write.photoPrompt is the interface-language line under the
                ruby one. Remove clears the File — Attachments watches for
                that and resets its input — and Change opens the same picker
                again.
              */}
              {/*
                Where the preview would have gone, when there is none: the
                picker's error. It was rendered inside the attachments card,
                which on a phone is three cards below this notebook — so a
                tap on the chip above that failed validation looked like a
                tap that did nothing. The card no longer shows it
                (hidePhotoError); this is the one place it appears. Not
                inside the blank-page block above, because "Add photo" in the
                card can fail after the first character too, and the answer
                belongs next to the text either way.
              */}
              {photoError && !photoFile && (
                <p className="mb-3 rounded-lg bg-apricot/10 px-3 py-1.5 text-xs text-apricot">
                  {photoError}
                </p>
              )}

              {photoFile && photoPreviewUrl && (
                <div className="mb-3 flex items-start gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreviewUrl}
                    alt=""
                    className="h-24 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Bilingual
                      jp="この写真(しゃしん)のこと、一文(いちぶん)で。"
                      en={t("write.photoPrompt")}
                      jpClassName="text-sm text-ink/80"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PHOTO_STARTERS.map((starter) => (
                        <button
                          key={starter}
                          type="button"
                          onClick={() => insertAtCursor(starter.replace(/[（(][ぁ-んァ-ヶー]+[）)]/g, ""))}
                          className="rounded-full border border-line bg-paper px-2.5 py-0.5 font-jp text-sm text-pine hover:border-moss hover:bg-mint/60"
                        >
                          <Furigana text={starter} />
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-3 text-xs font-medium text-muted">
                      <button
                        type="button"
                        onClick={() => attachmentsRef.current?.openPhotoPicker()}
                        className="hover:text-pine"
                      >
                        {t("write.changePhoto")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoFile(null)}
                        className="hover:text-apricot"
                      >
                        {t("attach.remove")}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* notebook paper textarea */}
              {/* The placeholder is Japanese on purpose and is not in the
                  catalogue: it is the first two words of a diary, the thing
                  being typed, not interface text. An unused `write.placeholder`
                  key ("Write in Japanese (or try your best!)…") sat in every
                  locale for months without being wired here; it is deleted
                  rather than wired, because switching what the blank page
                  shows would land in the same release as Obie's line above and
                  make the two impossible to tell apart. */}
              <textarea
                ref={editorRef}
                data-tour="write-editor"
                value={text}
                onChange={(e) => {
                  const value = e.target.value;
                  // With romaji on, only the text before the caret is
                  // converted (that is where typing happens), and the caret
                  // is put back after it. IMEMode keeps a lone trailing "n"
                  // until the next letter decides ん or な行. Skipped while
                  // a real Japanese keyboard is composing.
                  const native = e.nativeEvent as InputEvent;
                  if (!romaji || native.isComposing || !/[a-zA-Z.,!?\-]/.test(value)) {
                    setText(value);
                    return;
                  }
                  const el = e.target;
                  const caret = el.selectionStart ?? value.length;
                  const before = toKana(value.slice(0, caret), { IMEMode: true });
                  setText(before + value.slice(caret));
                  requestAnimationFrame(() => el.setSelectionRange(before.length, before.length));
                }}
                placeholder={romaji ? "kyouha… → きょうは…" : photoFile ? "この写真は、…" : "今日は、…"}
                rows={7}
                className="notebook block w-full resize-none rounded-lg bg-transparent px-3 pt-[7px] font-jp text-lg leading-[34px] text-ink placeholder:text-muted/60 focus:outline-none"
              />

              {/* Romaji → kana switch, and a nudge toward it when someone is
                  plainly typing romaji without it (letters, no kana at all). */}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={romaji}
                  onClick={() => toggleRomaji(!romaji)}
                  className={`press-in inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    romaji ? "border-pine bg-pine text-cream" : "border-line bg-paper text-pine hover:border-moss"
                  }`}
                >
                  <span aria-hidden className="font-jp">a→あ</span>
                  {t("write.romaji.toggle")}
                </button>
                {!romaji && /[a-zA-Z]{5,}/.test(text) && !/[぀-ヿ一-鿿]/.test(text) && (
                  <span className="nudge-in text-xs text-apricot">{t("write.romaji.hint")}</span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between">
                {/* Three states, one element. Plain count while there is room,
                    the cap once the entry nears it, and the apricot treatment
                    on top of that once it is over — that last state is
                    unchanged, deliberately: it is what tells someone their
                    text will not save, and softening it would leave them
                    writing past a wall they cannot see.

                    Rendered in every state rather than hidden below the
                    threshold, because the row is justify-between and the
                    "load a sample" button on the right would slide across to
                    fill the gap the moment the counter vanished. */}
                {/* Obie keeps the learner company beside the count — see
                    WriteBuddy. Wrapped with the count so the row's
                    justify-between still has exactly two children. */}
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <WriteBuddy len={len} />
                  <span className={`text-sm ${overLimit ? "font-semibold text-apricot" : "text-muted"}`}>
                    {showCharCap
                      ? t("write.charCount", { len, max: maxChars })
                      : t("write.charCountPlain", { len })}
                  </span>
                </span>
                {/*
                  Loading the sample replaces the whole editor — it is a
                  finished four-sentence diary, so there is nowhere to insert
                  it into a draft that would still read as Japanese. That makes
                  it the one control here that can destroy work, and until now
                  it did so on a single tap with nothing in the way.

                  So: one tap when the editor is empty, where there is nothing
                  to lose, and a confirm step once there is. Same showConfirm
                  state pattern as DeleteDiaryButton, and window.confirm is
                  avoided for the same reason it is avoided there — a native
                  dialog in the iOS WebView is not this app.

                  Inline rather than DeleteDiaryButton's full-screen modal: the
                  trigger is a text link sharing a row with the character
                  count, and a backdrop over the whole page for a local,
                  undoable-by-retyping action would be out of scale with it.
                */}
                {confirmSample ? (
                  <span className="flex items-center gap-2 text-xs">
                    <span className="text-muted">{t("write.sampleConfirm.title")}</span>
                    <button
                      onClick={() => { setText(sampleDraft); setConfirmSample(false); }}
                      className="font-semibold text-apricot hover:underline"
                    >
                      {t("write.sampleConfirm.replace")}
                    </button>
                    <button
                      onClick={() => setConfirmSample(false)}
                      className="font-semibold text-muted hover:text-ink"
                    >
                      {t("write.sampleConfirm.cancel")}
                    </button>
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      if (text.trim()) setConfirmSample(true);
                      else setText(sampleDraft);
                    }}
                    className="whitespace-nowrap text-xs font-semibold text-moss-600 hover:text-pine"
                  >
                    {locale === "ja" ? <Furigana text="サンプルを入(い)れる" /> : t("write.loadSample")}
                  </button>
                )}
              </div>

              {/* Sentence starters, one row under the cursor. Same chips and
                  the same insertAtCursor as before; the mint box and its
                  heading are gone, the chips explain themselves. Scrolls
                  sideways on a phone instead of wrapping into five rows. */}
              <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
                {templates.slice(0, 5).map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => insertAtCursor(tpl.starter.replace(/[（(][ぁ-んァ-ヶー]+[）)]/g, ""))}
                    className="shrink-0 rounded-full border border-line bg-paper px-3 py-1 font-jp text-sm text-pine hover:border-moss hover:bg-mint/60"
                  >
                    <Furigana text={tpl.starter} />
                  </button>
                ))}
              </div>

              <div className="mt-3">
              {/* 「これ日本語でなんて言う？」 — 本文のすぐ上に置く。書いていて
                  詰まったときに目を落とす先がここで、Hints の帯と違って畳まれ
                  ていない。挿入はカーソル位置に、本文には漢字だけが入る。 */}
              <WordLookup onInsert={insertAtCursor} />
              </div>

              {/* selectors */}
              <div className="mt-4 flex flex-wrap gap-2" data-tour="write-options">
                <Selector label={t("write.level")} value={levels[level]} onClick={() => cycle(setLevel, levels.length)} />
                <Selector label={t("write.style")} value={styleJP[styles[style]]} onClick={() => setStyle((n) => (n+1)%styles.length)} />
                <Selector label={t("write.mood")} value={moods[mood]} onClick={() => cycle(setMood, moods.length)} />
                <Selector label={t("write.weather")} value={weathers[weather]} onClick={() => cycle(setWeather, weathers.length)} />
              </div>

              {/* Tags, photo / audio and place, folded into one line until
                  wanted. They are all optional, and open they were three
                  blocks (tags above the editor, two cards below it) between
                  the learner and the correct button. Everything stays
                  mounted while folded — Attachments holds the photo input
                  the "start with a photo" chip opens through its ref. */}
              <div className="mt-4 rounded-xl border border-line">
                <button
                  type="button"
                  aria-expanded={showExtras}
                  onClick={() => setShowExtras((v) => !v)}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold text-pine"
                >
                  <Icon.plus className="h-4 w-4 text-moss-600" />
                  <span className="flex-1">{t("write.extras.title")}</span>
                  {extrasCount > 0 && (
                    <span className="rounded-full bg-mint px-2 py-0.5 text-xs text-pine">
                      {t("write.extras.count", { n: extrasCount })}
                    </span>
                  )}
                  <span className={`text-muted transition-transform duration-200 ${showExtras ? "rotate-180" : ""}`}>▾</span>
                </button>
                <div className={showExtras ? "space-y-3 border-t border-line p-3" : "hidden"}>
              {/* tag selector */}
              <div className="mb-4">
                <p className="mb-1.5 text-xs font-semibold text-pine">{t("write.extras.tags")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_TAGS.map((t) => {
                    const active = tags.includes(t.key);
                    return (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() =>
                          setTags((prev) =>
                            active ? prev.filter((x) => x !== t.key) : [...prev, t.key]
                          )
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? "bg-pine text-cream"
                            : "border border-line bg-paper text-ink/70 hover:border-moss hover:text-pine"
                        }`}
                      >
                        #{t.key} <span className={active ? "opacity-70" : "text-muted"}>{t.en}</span>
                      </button>
                    );
                  })}
                </div>
                {/* custom tag input */}
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = customTagInput.trim().replace(/^#/, "");
                        if (val && !tags.includes(val) && tags.length < 10) {
                          setTags((prev) => [...prev, val]);
                          setCustomTagInput("");
                        }
                      }
                    }}
                    maxLength={20}
                    placeholder="カスタムタグ（Enter で追加）"
                    className="flex-1 rounded-full border border-line bg-paper px-3 py-1 text-base text-ink placeholder:text-muted focus:border-moss focus:outline-none"
                  />
                </div>
                {/* selected custom tags */}
                {tags.filter((t) => !PRESET_TAG_KEYS.has(t)).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tags.filter((t) => !PRESET_TAG_KEYS.has(t)).map((t) => (
                      <span
                        key={t}
                        className="flex items-center gap-1 rounded-full bg-pine px-2.5 py-1 text-[11px] font-semibold text-cream"
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() => setTags((prev) => prev.filter((x) => x !== t))}
                          className="opacity-60 hover:opacity-100"
                          aria-label={`Remove tag ${t}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

          {/* attachments */}
          {/* hidePhotoPreview / hidePhotoError: the photo, and whatever the
              picker has to say about it, are shown in the notebook above the
              text. The card keeps its "Add photo" button and the picker
              itself — the notebook's chip opens that same picker through
              the ref. */}
          <Attachments
            ref={attachmentsRef}
            photoFile={photoFile}
            audioFile={audioFile}
            onPhotoChange={setPhotoFile}
            onAudioChange={setAudioFile}
            hidePhotoPreview
            hidePhotoError
            onPhotoError={setPhotoError}
            onPhotoPreparing={setPhotoPreparing}
          />

          {/* location picker */}
          <div className="rounded-[var(--radius-card)] border border-line bg-paper shadow-card">
            <button
              type="button"
              onClick={() => setShowLocationPicker((v) => !v)}
              className="flex w-full items-center gap-2.5 px-5 py-4 text-left"
            >
              <Icon.mapPin className="h-5 w-5 shrink-0 text-moss-600" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-pine">
                  {t("map.heading")}
                  {places.length > 0 && (
                    <span className="ml-2 text-xs font-normal text-muted">
                      {t("map.selectedCount", { n: places.length })}
                    </span>
                  )}
                </p>
              </div>
              <span
                className={`text-muted transition-transform duration-200 ${
                  showLocationPicker ? "rotate-180" : ""
                }`}
              >
                ▾
              </span>
            </button>

            {/* selected place chips */}
            {places.length > 0 && (
              <div className="flex flex-wrap gap-1.5 px-5 pb-3">
                {places.map((p, i) => (
                  <span
                    key={`${p.lat}-${p.lng}-${i}`}
                    className="flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-pine"
                  >
                    📍 {p.name}
                    <button
                      type="button"
                      onClick={() =>
                        setPlaces((prev) => prev.filter((_, j) => j !== i))
                      }
                      className="ml-0.5 opacity-60 hover:opacity-100"
                      aria-label={`Remove ${p.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {showLocationPicker && (
              <div className="px-5 pb-5">
                <DiaryMapPicker places={places} onPlacesChange={setPlaces} />
              </div>
            )}
          </div>
                </div>
              </div>

              {/* actions */}
              <div className="mt-5">
                {/*
                  主役は AI 添削ひとつ。副次の2つは下段の小さなテキストリンクに
                  落とす。以前は3つとも同じ大きさの pill を justify-end で並べて
                  いたが、375px では入りきらず折り返して縦積みになり、目線が最初
                  に当たるのが一番使われない機能だった。

                  data-tour="write-correct" はこのボタンに付いたまま維持すること。
                  ツアーのステップ4がこのアンカーを指している。`!result` の外に
                  置いてあるのも意図的で、添削後にアンカーごと消えるとツアーが
                  空振りする。
                */}
                <div className="flex justify-center">
                  <Button
                    data-tour="write-correct"
                    size="lg"
                    className="w-full sm:w-auto sm:min-w-[16rem]"
                    onClick={handleCorrect}
                    disabled={!text.trim() || overLimit || loading || seekingPeer || justSaving || remaining <= 0}
                  >
                    {/* The longest wait in the app — a whole correction comes
                        back through here — and until now it was announced by
                        the label changing to "Correcting…" and nothing else.
                        Disabled dims the button to 60%, which reads as "not
                        available" rather than "working": the same thing the
                        button looks like when there is no text to correct yet.
                        The ring is the one every other in-flight state in the
                        app already uses, cream-on-dark like the rest of them,
                        and Button's own gap-2 spaces it.

                        motion-safe: because globals.css collapses
                        animation-duration to 0.001ms under reduced motion,
                        which does not stop an infinite spin — it just makes it
                        too fast to see. Held still, the ring's lighter arc
                        still marks this out as the working state.

                        Width needs nothing: w-full below sm, and at sm and up
                        min-w-[16rem] is 256px against a 186px idle label and a
                        143px working one, so the button is already the same
                        size in every state. */}
                    {loading ? (
                      <>
                        <span
                          aria-hidden
                          className="h-3.5 w-3.5 rounded-full border-2 border-cream/30 border-t-cream motion-safe:animate-spin"
                        />
                        {t("write.correcting")}
                      </>
                    ) : remaining <= 0 ? (
                      t("write.limitTitle")
                    ) : (
                      <><Icon.sparkle className="h-4 w-4" /> {t("write.correctBtn")}</>
                    )}
                  </Button>
                </div>

                {!result && (
                  /*
                    375px でこのカードの実効幅は 283px しかない（画面 375 − main の
                    px-4 が 32 − カードの pl-9 + pr-6 が 60）。英語の
                    "Ask the community · Just save (no correction)" は 45 文字で、
                    text-sm だと約 290px ではみ出す。text-xs まで落として収める。

                    size="sm" は text-sm を含むので、className の text-xs と衝突する。
                    CSS の勝敗は class 属性の並び順ではなくスタイルシート上の定義順で
                    決まり、生成物では text-xs が text-sm より後に来るので text-xs が
                    勝つ（ビルド後の CSS で確認済み）。Tailwind の並び順に依存している
                    ので、上書きが効かなくなったらここを疑う。

                    flex-wrap は保険。write.justSave は9言語すべて英語のままなので今は
                    全員この幅だが、訳が入れば溢れる。そのとき崩れずに2行へ落ちる。
                  */
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      onClick={handleSeekPeerCorrection}
                      disabled={!text.trim() || overLimit || loading || justSaving || seekingPeer || saving}
                    >
                      {seekingPeer ? t("write.seekingPeer") : t("write.seekPeer")}
                    </Button>
                    <span aria-hidden className="text-xs text-muted">·</span>
                    {/*
                      Free の添削は1日1回。remaining <= 0 の日は上の主役ボタンが
                      disabled になり、Just save がその日唯一の保存経路になる。実測でも
                      Just save 123件のうち 28.5% がその状況下だった。小さなテキスト
                      リンクのままだと保存手段が無い画面に見えるので、枠切れの日だけ
                      副次から昇格させる。remaining は読むだけで、添削回数のカウント
                      そのものには触れていない。
                    */}
                    <Button
                      variant={remaining <= 0 ? "secondary" : "ghost"}
                      size={remaining <= 0 ? "md" : "sm"}
                      className={remaining <= 0 ? "" : "text-xs"}
                      onClick={handleJustSave}
                      disabled={!text.trim() || overLimit || loading || justSaving || seekingPeer || saving}
                    >
                      {justSaving ? t("write.justSaving") : t("write.justSave")}
                    </Button>
                  </div>
                )}
              </div>
              {/* While the correction is coming: something to read or do. Gone
                  as soon as the first part of the result streams in. */}
              {loading && !partialCorrection && <CorrectionWait />}
              {overLimit && (
                <p className="mt-2 text-right text-sm text-apricot">
                  {t("write.charLimit", { max: maxChars })}
                </p>
              )}
              {justSaveError && (
                <p className="mt-2 rounded-lg bg-apricot/10 px-3 py-2 text-sm text-apricot">
                  {justSaveError}
                </p>
              )}
              {seekPeerError && (
                <p className="mt-2 rounded-lg bg-apricot/10 px-3 py-2 text-sm text-apricot">
                  {seekPeerError}
                </p>
              )}
              {correctError && (
                <p className="mt-2 rounded-lg bg-apricot/10 px-3 py-2 text-sm text-apricot">
                  {correctError}
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Right rail */}
        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          {/*
            Obie's note used to open this rail. It is now the line above the
            editor, shown while the page is blank — see the comment there.
            Nothing in the rail says "short is fine" any more, and that is
            the point: on a phone the rail renders after the attachments and
            the map, so a reassurance here was one the learner met after
            pressing the correct button, not before writing.
          */}

          {/* Hints and the saved-word reminder, beside the editor on a
              desktop and after it on a phone — help for when you are
              stuck, not something to read before the first word. */}
          <div className="space-y-3 rounded-[var(--radius-card)] border border-line bg-paper p-4 shadow-card [&>*:last-child]:mb-0 [&>*]:mb-0">
              {/* hints — one collapsed band; hint content never touches the text */}
              <HintsSection>
                <TrainDiagram />
              </HintsSection>

              {/* Saved-word reminder — outside the Hints band on purpose, since
                  that band is collapsed on every mount and this needs to be
                  seen without being opened. Renders nothing when empty. */}
              {/* slice(0, 3): the query now returns every unfinished word so the
                  scan result can look up readings, but the row still shows the
                  three closest to graduating, exactly as before. */}
              <SavedWordsRow words={savedWords.slice(0, 3)} />

          </div>

          {/* Writing tips */}
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 shadow-card">
            <p className="mb-1 font-serif font-bold text-pine">{t("write.writingTips")}</p>
            <ul className="mt-2 space-y-3">
              {tips.map((tip) => (
                <li key={tip.en} className="flex items-start gap-2.5 text-sm text-ink/80">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-mint text-moss-600">
                    <Icon.check className="h-3.5 w-3.5" />
                  </span>
                  <Bilingual jp={tip.jp} en={tip.en} />
                </li>
              ))}
            </ul>
          </div>

          {/* The Obie sticky note that used to sit here is gone. It said
              「短くてもいいよ。続けることがいちばん！」— the "short is fine"
              half is now Obie's line above the editor, said before the
              learner starts; the "keep it up" half moved to where it lands
              better: the line under the correction result, where something
              has just been finished.

              dashboard.obieTip is still used by /dashboard — the key stays. */}
        </div>
      </div>

      {/* Early partial display — natural Japanese shown as soon as both corrected+natural fields arrive */}
      {partialCorrection && !result && (
        <section className="space-y-4 border-t border-line pt-8">
          <div className="flex items-center gap-2">
            <span>🌸</span>
            <h2 className="font-serif text-2xl font-bold text-pine">
              <Furigana text="添削結果(てんさくけっか)" />
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="gloss-card rounded-[var(--radius-card)] p-6">
              <p className="mb-1.5 text-xs font-semibold text-muted">
                {t("correction.originalText")}
              </p>
              <p className="font-jp text-[15px] leading-loose text-ink/70">{text}</p>
            </div>
            <div
              className="gloss-panel relative rounded-[var(--radius-card)] p-6"
              style={{ "--color-tint": "var(--color-tint-sage)" } as CSSProperties}
            >
              <p className="mb-1.5 text-xs font-semibold text-muted">
                {t("correction.naturalJapanese")}
              </p>
              <p className="font-jp text-[15px] leading-loose text-ink">
                <Furigana text={partialCorrection.natural} />
              </p>
            </div>
          </div>
          {/* The natural version has arrived; the explanation is still on its
              way. Instead of two grey placeholder blocks, the same "while you
              wait" card as under the button (Obie, a tip, the quiz), already
              at the explaining stage. 2026-12-03: the streamed first part used
              to make the waiting card vanish almost at once. */}
          <CorrectionWait startStage={2} />
        </section>
      )}

      {/* AI Teacher's Feedback */}
      {/* correction-settle: the skeletons above are replaced by this in a
          single frame otherwise, which is a hard cut at the one moment in the
          app the learner has been waiting for. See globals.css for why it
          fades up from 0.35 and not from nothing. Presentation only — the
          streaming that fills `result` is untouched. */}
      {result && (
        <section className="correction-settle space-y-4 border-t border-line pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span>🌸</span>
              <h2 className="font-serif text-2xl font-bold text-pine">
                <Furigana text="添削結果(てんさくけっか)" />
              </h2>
              <span className="text-sm font-medium text-muted">{t("write.resultTitle")}</span>
            </div>
            {saving ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-sm font-semibold text-pine">
                {t("write.saving")}
              </span>
            ) : savedEntryId ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-moss-600">✓ {t("write.savedMsg")}</span>
                <PublicToggle diaryId={savedEntryId} initialPublic={false} />
                <a
                  href={`/diary/${savedEntryId}`}
                  className="gloss-btn shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-cream hover:brightness-105"
                >
                  {t("write.viewDiary")}
                </a>
              </div>
            ) : (
              <Button onClick={handleSave}>
                <Icon.check className="h-4 w-4" /> {t("write.saveBtn")}
              </Button>
            )}
          </div>
          {/*
            The one place in the app that says what a sentence a day adds up
            to, and it says it here because here is where something has just
            been finished. Before writing it would be another number to live
            up to; after the correction it is the receipt.

            Deliberately arithmetic rather than a count. The page holds no
            entry total — it never loads the learner's other diaries — so a
            real tally would mean a new query, and this needs none: one a day
            is thirty a month whoever is reading it, on their first diary as
            much as their fortieth.

            ⚠️ Outside CorrectionTopBlock on purpose. That component renders
            correction.obieCheer, which the model writes fresh for this diary
            (api/correct's prompt 17). A fixed line inside the same 🐾 card
            would make the personal one look canned. This sits above it, in
            the section, and is not attributed to Obie at all.
          */}
          <Bilingual
            jp="一文(いちぶん)ずつでも、30日(にち)で30文(ぶん)。"
            en={t("write.afterCorrection.en")}
            className="text-sm text-ink/70"
            enClassName="text-muted"
          />
          {saveError && (
            <p className="rounded-lg bg-apricot/10 px-3 py-2 text-sm text-apricot">
              {saveError}
            </p>
          )}
          {/* The top of the correction, in front of the gate: the title,
              Obie's cheer, and the learner's sentence beside the natural one.
              Without it the page opened straight onto a microphone and read as
              though nothing had been corrected. CorrectionResult below is
              given showTopBlock={false}, so this appears once. */}
          <CorrectionTopBlock
            correction={result}
            usedExpressions={usedExpressions}
            streak={streakDays}
          />

          {/* Read it aloud, before the explanation is on screen. Outside
              CorrectionResult on purpose: that component renders in the
              tutorial too, on a sample diary. Rendered whether or not the gate
              is open — once the learner moves on it collapses to a one-line
              record of what they chose, which is also the way back in after a
              skip. */}
          {shadowReady && (
            <ShadowingStep
              sentence={shadowSentence}
              entryId={savedEntryId}
              remaining={shadowRemaining}
              outcome={shadowOutcome}
              onOutcome={setShadowOutcome}
              onCounted={() => setShadowUsedToday((n) => n + 1)}
            />
          )}

          {/* Everything below waits for that one sentence. The header, the save
              state and the link to the diary all stay above this line — a
              learner who would rather not record must still be able to keep
              what they wrote. */}
          {shadowOpen && (
            <>
            {/* Free corrections generate neither drills nor the mini lesson (see
                includeDrills / includeMiniLesson in /api/correct), so show the
                locked placeholders rather than two gaps. */}
            {/* showTopBlock={false}: the title, the cheer, the used-expressions
                panel and the 元の文 / 自然な日本語 pair are already on screen
                above the shadowing card, so this renders from the explanation
                down. usedExpressions moved up there with them and is no longer
                passed here — passing it would print the panel twice. */}
            <CorrectionResult
              correction={result}
              showTopBlock={false}
              // nextSteps belongs here and only here — this is the one screen
              // where the learner has just been handed this correction. The
              // tour sample, the demo route and diary detail all leave it out;
              // see the prop's own docs for why each of them must.
              locked={{
                drills: isFreePlan,
                miniLesson: isFreePlan,
                nextSteps: isFreePlan,
                mistakes: isFreePlan,
                vocabulary: isFreePlan,
                explanation: isFreePlan,
                teacherNote: isFreePlan,
              }}
              plan={plan}
            />
            <p className="pt-1 text-center text-xs text-muted">
              {t("write.aiDisclaimer")}
            </p>

            {/* The finish line: Obie, today's numbers and his gift — at the
                end of the reading, never over it (see DiaryComplete). */}
            {savedEntryId && (
              <DiaryComplete key={`done-${savedEntryId}`} diaryId={savedEntryId} text={text} streak={streakDays} />
            )}

            {/* Listening practice on the sentence that was just corrected.
                Placed here rather than inside CorrectionResult because that
                component renders in the tour as well, on a sample diary — a link
                to /dictation/<sample id> would go nowhere. Needs savedEntryId:
                the exercise page loads the row by id, so there has to be a row.
                hasDictation() keeps it hidden when the natural version has no
                readings to mark against. */}
            {savedEntryId && hasDictation(result.natural) && (
              <DictationLink diaryId={savedEntryId} />
            )}

            {/* Obie's quiz: a few quick questions from earlier diaries and the
                vocabulary book, once this diary is stored. Renders nothing
                when there is nothing to ask. */}
            {savedEntryId && <ObieQuiz key={savedEntryId} excludeDiaryId={savedEntryId} />}

            {/* Revise & recheck — rewrite the diary and get lightweight diff feedback */}
            <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 shadow-card">
              {!reviseMode ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-serif text-lg font-bold text-pine">
                      <Furigana text="書(か)き直(なお)してみる" />
                    </p>
                    <p className="mt-0.5 text-sm text-ink/70">
                      {!recheckExhausted
                        ? t("recheck.introDesc")
                        : isFreePlan
                          ? t("recheck.limitReachedDaily")
                          : t("recheck.limitReached", { n: recheckLimit })}
                    </p>
                  </div>
                  <Button
                    onClick={startRevise}
                    variant="secondary"
                    className="shrink-0"
                    disabled={recheckExhausted}
                  >
                    <Icon.sparkle className="h-4 w-4" /> {t("recheck.reviseBtn")}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span>✏️</span>
                    <p className="font-serif text-lg font-bold text-pine">
                      <Furigana text="書(か)き直(なお)し" />
                    </p>
                    <span className="text-sm font-medium text-muted">{t("recheck.editorTitle")}</span>
                  </div>
                  <p className="text-sm text-ink/70">{t("recheck.editorHint")}</p>
                  <textarea
                    value={revisedText}
                    onChange={(e) => setRevisedText(e.target.value)}
                    rows={7}
                    className="notebook block w-full resize-none rounded-lg border border-line bg-transparent px-3 pt-[7px] font-jp text-lg leading-[34px] text-ink placeholder:text-muted/60 focus:border-moss focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm text-muted">
                      {!recheckExhausted
                        ? t("recheck.remaining", { n: recheckLeft })
                        : isFreePlan
                          ? t("recheck.limitReachedDaily")
                          : t("recheck.limitReached", { n: recheckLimit })}
                    </span>
                    <div className="flex items-center gap-3">
                      <Button variant="ghost" onClick={cancelRevise} disabled={rechecking}>
                        {t("recheck.cancel")}
                      </Button>
                      <Button
                        onClick={handleRecheck}
                        disabled={!revisedText.trim() || rechecking || recheckExhausted}
                      >
                        {rechecking ? (
                          t("recheck.rechecking")
                        ) : (
                          <><Icon.sparkle className="h-4 w-4" /> {t("recheck.recheckBtn")}</>
                        )}
                      </Button>
                    </div>
                  </div>
                  {recheckError && (
                    <p className="rounded-lg bg-apricot/10 px-3 py-2 text-sm text-apricot">
                      {recheckError}
                    </p>
                  )}
                  {recheckResult && (
                    <div className="border-t border-line pt-4">
                      <RecheckResult result={recheckResult} />
                    </div>
                  )}
                </div>
              )}
              {showRecheckUpgrade && isFreePlan && (
                <div className="gloss-panel mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] p-4" style={{ ["--tint" as string]: "var(--color-tint-sand)" } as CSSProperties}>
                  <p className="text-sm text-ink/80">
                    {t("recheck.limitReachedFree", {
                      limit: RECHECK_LIMITS.free,
                      plusLimit: RECHECK_LIMITS.plus,
                    })}
                  </p>
                  {/* iOS native app: hide all paid upgrade CTAs (App Store policy) */}
                  {!isIosApp && (
                    <a href="/upgrade" className="gloss-btn shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-cream hover:brightness-105">
                      {t("write.upgradeToPlus")}
                    </a>
                  )}
                </div>
              )}
            </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

function extractField(buf: string, fieldName: string): string | null {
  const re = new RegExp(`"${fieldName}"\\s*:\\s*"((?:[^"\\\\]|\\\\[\\s\\S])*)"`);
  const m = buf.match(re);
  return m ? m[1] : null;
}

function safeJson(content: string): Record<string, unknown> | null {
  try {
    return JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch { /* fall through */ }
    }
    return null;
  }
}

