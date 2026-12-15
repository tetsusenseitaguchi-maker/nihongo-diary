import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, Badge, LinkButton } from "@/components/ui";
import { Avatar } from "@/components/ObiePhoto";
import { ProfileAvatarStage } from "@/components/ProfileAvatarStage";
import { LogoutButton } from "@/components/LogoutButton";
import { UserSearch } from "@/components/UserSearch";
import { LanguageSelector } from "@/components/LanguageSelector";
import { InviteLinkButton } from "@/components/InviteLinkButton";
import { ManageSubscriptionButton } from "@/components/ManageSubscriptionButton";
import { DeleteAccountButton } from "@/components/DeleteAccountButton";
import { DiscoveryOptOutToggle } from "@/components/DiscoveryOptOutToggle";
import { DailyReviewPushToggle } from "@/components/DailyReviewPushToggle";
import { SoundEffectsToggle } from "@/components/SoundEffectsToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WebPushToggle } from "@/components/WebPushToggle";
import { RestorePurchasesButton } from "@/components/RestorePurchasesButton";
import { computeStats, type DiaryRow } from "@/lib/diary";
import { getServerT } from "@/lib/i18n-server";
import { normalizePlan, PLAN_LABELS } from "@/lib/plans";
import { isAndroidAppRequest, isNativeRequest } from "@/lib/native";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, stripe_customer_id, plan")
    .eq("id", user.id)
    .single();

  const { data: diaryData } = await supabase
    .from("diary_entries")
    .select("diary_date")
    .eq("user_id", user.id);
  const stats = computeStats((diaryData ?? []) as DiaryRow[]);

  const [{ count: followers }, { count: followingCount }] = await Promise.all([
    supabase.from("follows").select("*", { count: "exact", head: true }).eq("following_id", user.id),
    supabase.from("follows").select("*", { count: "exact", head: true }).eq("follower_id", user.id),
  ]);

  // A query of its own, deliberately not a column bolted onto the profiles
  // select above — that one also reads plan, and widening a select that reads
  // plan is exactly the shape of the change that once made everyone Free.
  // maybeSingle() because having no row is the normal case: it means the user
  // has never touched the switch, which is the same as not being opted out.
  const { data: discovery } = await supabase
    .from("discovery_settings")
    .select("opted_out")
    .eq("user_id", user.id)
    .maybeSingle();

  // Also a query of its own, and for the same reason — even though this one is
  // a column on profiles and the select above it would hand it over for free
  // (that select is `*`, so it already carries daily_review_push today).
  //
  // Two things make the separate read worth its round trip. That `*` is one
  // edit away from an explicit column list, and on the day someone makes that
  // edit a toggle reading `profile.daily_review_push` would quietly start
  // reporting the default instead of the truth. And if this column is ever
  // missing in an environment, the failure has to land HERE — where it costs a
  // switch that shows the wrong position — rather than in a query that also
  // reads plan, where it costs everybody their subscription.
  //
  // maybeSingle() and ?? true: absent row, absent column and never-touched all
  // mean the same thing, which is the column's own default.
  const { data: pushPref } = await supabase
    .from("profiles")
    .select("daily_review_push")
    .eq("id", user.id)
    .maybeSingle();

  // The avatar, read on its own for the same reason as the two above.
  const { data: avatarRow } = await supabase
    .from("profiles")
    .select("avatar")
    .eq("id", user.id)
    .maybeSingle();

  const [t, isNative, isAndroid] = await Promise.all([getServerT(), isNativeRequest(), isAndroidAppRequest()]);
  const name = profile?.display_name || profile?.username || "Learner";
  const initials = name.slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-serif text-2xl font-bold tracking-tight text-pine">{t("profile.title")}</h1>

      <Card className="overflow-hidden p-6">
        <ProfileAvatarStage
          avatar={avatarRow?.avatar}
          editHref="/avatar"
          editLabel={t("avatar.edit")}
          makeLabel={t("avatar.makeYours")}
        />
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? (
            <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-sage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.avatar_url} alt={name} className="h-full w-full object-cover" />
            </span>
          ) : avatarRow?.avatar ? null : (
            <Avatar initials={initials} size={64} />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-serif text-xl font-bold text-pine">{name}</h2>
              {profile?.level && <Badge tone="moss">{profile.level}</Badge>}
            </div>
            <p className="text-sm text-muted">{profile?.username ? `@${profile.username}` : user.email}</p>
          </div>
        </div>

        {profile?.bio && (
          <p className="mt-4 text-[15px] leading-relaxed text-ink/80">{profile.bio}</p>
        )}

        <div className="mt-5 grid grid-cols-5 divide-x divide-line border-y border-line py-3">
          <Stat label={t("profile.stats.streak")} value={stats.currentStreak} />
          <Stat label={t("profile.stats.total")} value={stats.total} />
          <Stat label={t("profile.stats.thisMonth")} value={stats.thisMonthCount} />
          <Stat label={t("profile.stats.followers")} value={followers ?? 0} href="/profile/followers" />
          <Stat label={t("profile.stats.following")} value={followingCount ?? 0} href="/profile/following" />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <LinkButton href="/profile-setup" variant="secondary">{t("profile.editProfile")}</LinkButton>
          <LinkButton href="/stamps#wardrobe" variant="secondary">👕 {t("wardrobe.open")}</LinkButton>
          {profile?.username && (
            <Link href={`/profile/${profile.username}`} className="text-sm font-semibold text-moss-600 hover:text-pine">
              {t("profile.viewPublic")}
            </Link>
          )}
          <span className="ml-auto"><LogoutButton /></span>
        </div>
      </Card>

      <GroupHeading>{t("profile.group.plan")}</GroupHeading>
      {/* Plan overview — shown to everyone. Existing Stripe subscribers go
          straight to the billing portal (1-click shortcut); everyone else
          (Free, Apple IAP, never subscribed) goes to /upgrade, which already
          knows how to route each of those states correctly. */}
      <Card className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="font-serif font-bold text-pine">
            {PLAN_LABELS[normalizePlan(profile?.plan)]}
          </p>
          <p className="mt-0.5 text-sm text-muted">{t("upgrade.currentPlan", { plan: PLAN_LABELS[normalizePlan(profile?.plan)] })}</p>
        </div>
        {/* Android shell: nothing to buy or manage here (see isAndroidAppRequest). */}
        {isAndroid ? null : profile?.billing_source === "stripe" ? (
          <ManageSubscriptionButton />
        ) : (
          <LinkButton href="/upgrade" size="sm" variant="secondary">
            {t("profile.viewPlan")}
          </LinkButton>
        )}
      </Card>

      {/* Restore Purchases — second entry point, so a returning subscriber can
          restore without first walking into the purchase screen (App Store
          Review Guideline 3.1.1). Native only; on web there is no App Store
          receipt to restore. */}
      {isNative && !isAndroid && (
        <Card className="p-5">
          <p className="font-serif font-bold text-pine">{t("iap.restore")}</p>
          <p className="mt-0.5 mb-3 text-sm text-muted">{t("iap.restoreHint")}</p>
          <RestorePurchasesButton />
        </Card>
      )}

      <GroupHeading>{t("profile.group.friends")}</GroupHeading>

      {/* Invite friends */}
      {profile?.invite_code && (
        <Card className="p-6">
          <h2 className="mb-1 font-serif text-lg font-bold text-pine">{t("invite.sectionTitle")}</h2>
          <p className="mb-4 text-sm text-muted">{t("invite.sectionDesc")}</p>
          <InviteLinkButton inviteCode={profile.invite_code} />
        </Card>
      )}

      {/* Find friends */}
      <UserSearch />

      <GroupHeading>{t("profile.group.display")}</GroupHeading>

      {/* Language and sound in one card: both are how the app looks and
          sounds on this screen. Sound is per device, stored in the browser
          (see lib/sfx.ts). */}
      <Card className="divide-y divide-line p-0">
        <div className="p-5 sm:p-6">
          <h3 className="mb-1 font-serif text-base font-bold text-pine">{t("profile.language.title")}</h3>
          <p className="mb-3 text-sm text-muted">{t("profile.language.desc")}</p>
          <LanguageSelector initialLanguage={profile?.preferred_language ?? "en"} />
        </div>
        <div className="p-5 sm:p-6">
          <h3 className="mb-1 font-serif text-base font-bold text-pine">{t("profile.theme.heading")}</h3>
          <p className="mb-3 text-sm text-muted">{t("profile.theme.desc")}</p>
          <ThemeToggle />
        </div>
        <div className="p-5 sm:p-6">
          <h3 className="mb-1 font-serif text-base font-bold text-pine">{t("profile.sound.heading")}</h3>
          <p className="mb-3 text-sm text-muted">{t("profile.sound.desc")}</p>
          <SoundEffectsToggle />
        </div>
      </Card>

      {/* Privacy settings */}
      <Card className="p-6">
        <h2 className="font-serif text-lg font-bold text-pine">{t("profile.privacy.heading")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">
          {t("profile.privacy.private1")}
          <span className="font-semibold text-pine">{t("profile.privacy.private2")}</span>
          {t("profile.privacy.private3")}
          {" "}{t("profile.privacy.detail")}
        </p>

        {/* Sits inside the privacy card rather than in one of its own, so the
            switch is read directly under "private by default". The reassurance
            and the control that could be mistaken for weakening it belong on
            the same card. */}
        {/* id is the target of the shortcut in DiscoveryIntroModal — the
            announcement points here rather than carrying its own copy of the
            switch. scroll-mt clears the sticky top bar. */}
        <div id="discovery" className="mt-5 scroll-mt-24 border-t border-line pt-5">
          <h3 className="font-serif font-bold text-pine">{t("profile.discovery.heading")}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink/75">
            {t("profile.discovery.desc")}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {t("profile.discovery.privateNote")}
          </p>
          <div className="mt-4">
            <DiscoveryOptOutToggle
              userId={user.id}
              initialOptedOut={Boolean(discovery?.opted_out)}
            />
          </div>
        </div>

        {/* The reminder sits on the same card as Discovery: both are "what this
            app is allowed to do with you", and a settings page that scatters
            those makes people hunt. */}
        <div id="daily-review" className="mt-5 scroll-mt-24 border-t border-line pt-5">
          <h3 className="font-serif font-bold text-pine">
            {t("profile.dailyReview.heading")}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-ink/75">
            {t("profile.dailyReview.desc")}
          </p>
          {/* Shown to everyone, including on the web where no push can arrive.
              The setting belongs to the account, not to the device in front of
              them, and someone who reads their email on a laptop should not
              have to find an iPhone to turn a notification off. The line says
              where they actually turn up. */}
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {t("profile.dailyReview.iosNote")}
          </p>
          <div className="mt-4">
            <DailyReviewPushToggle
              userId={user.id}
              initialEnabled={(pushPref?.daily_review_push as boolean | null) ?? true}
            />
          </div>
        </div>

        {/* Renders nothing at all where notifications cannot be subscribed to —
            inside the iOS app, and in browsers without the Push API — so it
            needs no gate here. It owns its own heading for that reason: a
            heading rendered out here would survive the component hiding
            itself. */}
        <WebPushToggle />
      </Card>

      {/* Danger Zone */}
      <Card accent="none" className="!border-red-200 p-6">
        <h2 className="font-serif text-lg font-bold text-red-600">{t("profile.deleteAccount.heading")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">{t("profile.deleteAccount.desc")}</p>
        <div className="mt-4">
          <DeleteAccountButton />
        </div>
      </Card>
    </div>
  );
}

/** A small heading over a group of settings. */
function GroupHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="-mb-3 px-1 pt-2 text-sm font-semibold text-ink/70">{children}</h2>;
}

function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const inner = (
    <div className={`px-1 text-center ${href ? "rounded-lg transition-colors hover:bg-mint/50" : ""}`}>
      <p className="font-serif text-xl font-bold text-pine">{value}</p>
      <p className="text-[11px] leading-tight text-muted">{label}</p>
    </div>
  );
  if (href) return <Link href={href}>{inner}</Link>;
  return inner;
}
