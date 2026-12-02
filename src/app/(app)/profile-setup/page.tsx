"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, Button } from "@/components/ui";
import { Icon } from "@/components/icons";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { LOCALE_COOKIE } from "@/lib/i18n";
import { useLocale, useT } from "@/contexts/locale";
import { COUNTRIES, countryFlag } from "@/lib/countryFlag";
import { hasSeenPlansIntro, isNewAccount } from "@/lib/plans-intro/seen";
import type { Locale } from "@/lib/i18n";

const levels = ["N5", "N4", "N3", "N2", "N1"];

export default function ProfileSetupPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const { setLocale } = useLocale();
  const t = useT();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [level, setLevel] = useState("N5");
  const [levelTouched, setLevelTouched] = useState(false);
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [preferredLang, setPreferredLang] = useState("en");
  const [country, setCountry] = useState("");
  /**
   * profiles.created_at, read only to decide where saving sends the user.
   *
   * This page is not new-user-only: profile/page.tsx and dashboard/page.tsx
   * both link here as "Edit profile", so every existing account passes through
   * it. Starts null and stays null on any read failure, which resolves to
   * /dashboard — the plan intro must never open in front of someone who
   * already pays.
   */
  const [createdAt, setCreatedAt] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (data) {
        setDisplayName(data.display_name ?? "");
        setUsername(data.username ?? "");
        setLevel(data.level ?? "N5");
        setBio(data.bio ?? "");
        setAvatarUrl(data.avatar_url ?? "");
        setPreferredLang(data.preferred_language ?? "en");
        setCountry(data.country ?? "");
        // Already fetched by the select("*") above — no extra round trip, and
        // no new column: created_at has been on profiles since schema.sql.
        setCreatedAt(data.created_at ?? null);
      }
      setLoading(false);
    })();
  }, [router]);

  function friendly(message: string): string {
    if (message.includes("schema cache")) {
      return "データベースの準備がまだのようです。Supabase の SQL Editor で supabase/schema.sql を実行してから、もう一度お試しください。";
    }
    return message;
  }

  async function handleAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    // Goes through the API rather than straight to Storage so the file is
    // re-encoded and its EXIF dropped first: the avatars bucket is public, and
    // a phone photo carries the GPS coordinates of wherever it was taken.
    // The route resolves the object path itself, from the authenticated user.
    const fd = new FormData();
    fd.append("avatar", file);
    const res = await fetch("/api/profile/upload-avatar", { method: "POST", body: fd });
    if (!res.ok) {
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const body = await res.json().catch(() => ({}));
      setError(friendly((body as { error?: string }).error ?? "Avatar upload failed"));
      setUploading(false);
      return;
    }
    const { publicUrl } = (await res.json()) as { publicUrl: string };
    setAvatarUrl(`${publicUrl}?t=${Date.now()}`);
    setUploading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }
    // upsert so it works even if the profile row doesn't exist yet
    const { error } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        display_name: displayName,
        username,
        level,
        bio,
        avatar_url: avatarUrl ? avatarUrl.split("?")[0] : null,
        preferred_language: preferredLang,
        country: country || null,
      },
      { onConflict: "id" },
    );

    // Set cookie so the server immediately renders in the chosen language
    document.cookie = `${LOCALE_COOKIE}=${preferredLang};path=/;max-age=31536000;SameSite=Lax`;
    // Update LocaleContext (instant client UI update)
    await setLocale(preferredLang as Locale);

    if (error) {
      setError(friendly(error.message));
      setSaving(false);
      return;
    }
    /*
      The paid-plan intro shows once, to genuinely new accounts only.

      Both conditions have to hold, and they guard different things. The
      localStorage flag is what makes it once — it is written when the user
      takes "Start writing for free" off that screen. isNewAccount is what
      keeps it away from everyone else: this page is also "Edit profile", so
      without it every established account, the paying ones included, would be
      routed to a plan pitch every time they changed their bio. It fails
      closed, so an unreadable created_at also lands on /dashboard.

      /welcome-plans repeats the same isNewAccount check server-side. This one
      spares the round trip; that one is the guarantee, since it also covers
      anyone reaching the URL directly.
    */
    const showPlansIntro = !hasSeenPlansIntro() && isNewAccount(createdAt);

    router.push(showPlansIntro ? "/welcome-plans" : "/dashboard");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-6 text-center text-muted">Loading…</Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-pine">Set up your profile</h1>
        <p className="mt-1 text-ink/70">Tell other learners a little about you. 🌸</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <span className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-mint">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="avatar" className="h-full w-full object-cover" />
              ) : (
                <Icon.profile className="h-8 w-8 text-moss" />
              )}
            </span>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleAvatar}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                <Icon.camera className="h-4 w-4" /> {uploading ? t("profileSetup.uploading") : t("profileSetup.uploadPhoto")}
              </Button>
              <p className="mt-1.5 text-xs text-muted">{t("profileSetup.photoHint")}</p>
            </div>
          </div>

          {/* Language selection — shown first so new users pick before anything else */}
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">🌐 Display language / 表示言語</span>
            <p className="mb-2 text-xs text-muted">Choose the language for menus and buttons · メニューやボタンの言語を選んでください</p>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_LANGUAGES.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  onClick={() => {
                    setPreferredLang(l.code);
                    // Update cookie immediately so the page already starts reflecting the choice
                    document.cookie = `${LOCALE_COOKIE}=${l.code};path=/;max-age=31536000;SameSite=Lax`;
                    setLocale(l.code as Locale);
                  }}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    preferredLang === l.code ? "bg-pine text-cream" : "bg-mint text-pine hover:bg-moss/20"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </label>

          <Field label={t("profileSetup.displayName")} value={displayName} onChange={setDisplayName} />
          <Field label={t("profileSetup.username")} value={username} onChange={setUsername} />

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{t("profileSetup.levelLabel")}</span>
            <div className="flex flex-wrap gap-2">
              {levels.map((l) => (
                <button
                  type="button"
                  key={l}
                  onClick={() => {
                    setLevel(l);
                    setLevelTouched(true);
                  }}
                  aria-pressed={level === l}
                  className={`press-in inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    level === l ? "bg-pine text-cream" : "bg-mint text-pine hover:bg-moss/20"
                  } ${level === l && levelTouched ? "chip-pop" : ""}`}
                >
                  {/* A check that draws itself on the chosen level — only
                      once the learner has chosen, not on first paint. */}
                  {level === l && (
                    <svg aria-hidden viewBox="0 0 12 12" className={`h-3 w-3 ${levelTouched ? "check-draw" : ""}`}>
                      <path d="M2 6.5 L5 9 L10 3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
                    </svg>
                  )}
                  {l}
                </button>
              ))}
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{t("profileSetup.bioLabel")}</span>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder={t("profileSetup.bioPlaceholder")}
              className="w-full resize-none rounded-xl border border-line bg-paper px-4 py-2.5 text-ink outline-none focus:border-moss text-base"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{t("profileSetup.countryLabel")}</span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-ink outline-none focus:border-moss text-base"
            >
              <option value="">{t("profileSetup.countryPlaceholder")}</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {countryFlag(c.code)} {c.name}
                </option>
              ))}
            </select>
          </label>

          {error && <p className="rounded-lg bg-apricot/10 px-3 py-2 text-sm text-apricot">{error}</p>}

          <div className="flex gap-3">
            <Button type="submit" disabled={saving || uploading}>
              {saving ? t("profileSetup.saving") : t("profileSetup.saveBtn")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-ink outline-none focus:border-moss text-base"
      />
    </label>
  );
}
