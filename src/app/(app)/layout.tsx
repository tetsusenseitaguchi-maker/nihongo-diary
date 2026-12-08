import Link from "next/link";
import { cookies } from "next/headers";
import { Sidebar } from "@/components/Sidebar";
import { Logo } from "@/components/Logo";
import { TopBar } from "@/components/TopBar";
import { BottomNav } from "@/components/BottomNav";
import { Avatar } from "@/components/ObiePhoto";
import { Icon } from "@/components/icons";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { TimezoneSyncer } from "@/components/TimezoneSyncer";
import { InvitePendingHandler } from "@/components/InvitePendingHandler";
import { InstallPromptBanner } from "@/components/InstallPromptBanner";
import { NotificationBell } from "@/components/NotificationBell";
import { ObieNotificationSyncer } from "@/components/ObieNotificationSyncer";
import { PushRegistrar } from "@/components/PushRegistrar";
import { RevenueCatInit } from "@/components/RevenueCatInit";
import { NativeGate } from "@/components/NativeGate";
import { SoundUnlock } from "@/components/SoundUnlock";
import { createClient } from "@/lib/supabase/server";
import { LocaleProvider } from "@/contexts/locale";
import { TourProvider } from "@/contexts/tour";
import { TourGuide } from "@/components/tour/TourGuide";
import { normaliseLocale } from "@/lib/i18n";
import { getInitialMessages, getServerT } from "@/lib/i18n-server";
import { todayInTZ } from "@/lib/date-tz";
import { validateTZ } from "@/lib/tz-server";
import { FACE_COOKIE, OUTFIT_COOKIE, isFaceId, isOutfitId } from "@/lib/wardrobe";
import { parseAvatar } from "@/lib/avatar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let name = "Learner";
  let initials = "U";
  let avatarUrl = "";
  let avatarFig: unknown = null;
  let currentStreak = 0;
  let preferredLang = "en";
  const userId = user?.id ?? "";

  const cookieStore = await cookies();

  if (user) {
    // 400-day window: covers any realistic streak without fetching all-time entries on every page load
    const streakCutoff = new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const [{ data: profile }, { data: dateData }] = await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, username, avatar_url, avatar, preferred_language")
        .eq("id", user.id)
        .single(),
      supabase.from("diary_entries").select("diary_date").eq("user_id", user.id).gte("diary_date", streakCutoff),
    ]);
    name = profile?.display_name || profile?.username || user.email?.split("@")[0] || "Learner";
    initials = name.slice(0, 2).toUpperCase();
    avatarUrl = profile?.avatar_url || "";
    avatarFig = profile?.avatar ?? null;
    if (profile?.preferred_language) preferredLang = profile.preferred_language;

    const dateSet = new Set<string>((dateData ?? []).map((r: { diary_date: string }) => r.diary_date));
    const prevDay = (s: string) => {
      const d = new Date(s + "T00:00:00");
      d.setDate(d.getDate() - 1);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    const rawTz = cookieStore.get("user_tz")?.value;
    const tz = rawTz ? validateTZ(decodeURIComponent(rawTz)) : "UTC";
    let cur = todayInTZ(tz);
    if (!dateSet.has(cur)) cur = prevDay(cur);
    while (dateSet.has(cur)) {
      currentStreak++;
      cur = prevDay(cur);
    }
  }

  // Locale resolution: cookie takes priority (reflects last explicit choice),
  // fall back to the user's DB preference, then to "en".
  const cookieLang = cookieStore.get("NEXT_LOCALE")?.value;
  const locale = normaliseLocale(cookieLang || preferredLang);
  const initialMessages = await getInitialMessages(locale);
  // Pass the resolved locale explicitly — getServerT() alone re-reads the
  // cookie and would fall back to "en" when only the DB preference is set.
  const t = await getServerT(locale);

  // Obie's outfit, from the cookie the wardrobe writes: rendered on the
  // server, so Obie is dressed from the first paint on every device.
  const savedOutfit = cookieStore.get(OUTFIT_COOKIE)?.value;
  const outfit = isOutfitId(savedOutfit) ? savedOutfit : "season";
  const savedFace = cookieStore.get(FACE_COOKIE)?.value;
  const face = isFaceId(savedFace) ? savedFace : "none";

  return (
    <div data-outfit-root data-outfit={outfit} data-face={face} className="contents">
    <LocaleProvider initialLocale={locale} initialMessages={initialMessages}>
      {/* Wraps the whole (app) tree, not just the page, so layout-level pieces
          (nav, header) are reachable from the tour as well. Renders nothing on
          its own — the tour is invisible until an overlay is wired up. */}
      <TourProvider>
        <TourGuide />
        <TimezoneSyncer />
        <SoundUnlock />
        <InvitePendingHandler />
        <InstallPromptBanner />
        {userId && <ObieNotificationSyncer userId={userId} />}
        {userId && <PushRegistrar />}
        {userId && <RevenueCatInit userId={userId} />}
        <div className="min-h-screen bg-cream">
          {/* Desktop sidebar */}
          <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-line bg-paper lg:block">
            <Sidebar currentStreak={currentStreak} />
          </aside>

          {/* Mobile top header — pt covers status bar in PWA standalone (black-translucent) */}
          <header
            className="vt-app-header sticky top-0 z-20 border-b border-line bg-cream/90 px-4 backdrop-blur lg:hidden"
            style={{ paddingTop: "env(safe-area-inset-top)" }}
          >
            <div className="flex h-16 items-center justify-between">
              <Logo href="/dashboard" size="sm" />
              <div className="flex items-center gap-2">
                {/* Mobile-only entry point to the guide — the sidebar link that
                    hosts it on desktop is hidden below lg. */}
                <Link
                  href="/how-to-use"
                  data-tour="nav-how-to-use"
                  aria-label={t("nav.howToUse")}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper transition-colors hover:border-moss"
                >
                  <Icon.helpCircle className="h-5 w-5 text-ink/70" />
                </Link>
                <LanguageSwitcher compact />
                {userId && <NotificationBell userId={userId} />}
                <Link href="/profile" aria-label={t("nav.profile")} className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-line hover:ring-moss">
                  {avatarUrl && !parseAvatar(avatarFig) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl} alt={name} className="h-9 w-9 object-cover" />
                  ) : (
                    <Avatar initials={initials} avatar={avatarFig} size={36} />
                  )}
                </Link>
              </div>
            </div>
          </header>

          <div className="lg:pl-[264px]">
            {/* Desktop top bar */}
            <div className="sticky top-0 z-20 hidden border-b border-line bg-cream/85 px-6 py-3 backdrop-blur lg:block lg:px-10">
              <TopBar name={name} initials={initials} avatarUrl={avatarUrl} avatar={avatarFig} userId={userId} />
            </div>

            <main className="mx-auto max-w-6xl overflow-x-hidden px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
              {children}

              <AppFooter />
            </main>
          </div>

          <BottomNav />
        </div>
      </TourProvider>
    </LocaleProvider>
    </div>
  );
}

async function AppFooter() {
  const t = await getServerT();
  return (
    <footer className="mt-12 border-t border-line pt-6 text-center text-xs leading-relaxed text-muted">
      <p>{t("footer.disclaimer")}</p>
      <p className="mt-1">
        <NativeGate>
          {t("footer.beta")} ·{" "}
          <a href="/upgrade" className="font-semibold text-moss-600 hover:text-pine">{t("nav.upgrade")}</a>{" "}
          ·{" "}
        </NativeGate>
        {t("footer.terms")}
      </p>
      <p className="mt-1">
        {t("footer.createdBy")}{" "}
        <a href="https://www.youtube.com/@tetsusenseidesuyo" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-pine">Tetsu Sensei</a>
        {" "}·{" "}
        <a href="https://www.youtube.com/@tetsusenseidesuyo" target="_blank" rel="noopener noreferrer" className="hover:text-pine">YouTube</a>
        {" "}·{" "}
        <a href="https://www.skool.com/tetsu-senseis-lounge-8620/about" target="_blank" rel="noopener noreferrer" className="hover:text-pine">Skool</a>
      </p>
    </footer>
  );
}
