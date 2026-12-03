// Server-component-compatible viewer for saved diary attachments.
// No "use client" needed — <img> and <audio controls> are plain HTML.

type T = (key: string) => string;

export function DiaryAttachments({
  imageUrl,
  audioUrl,
  t,
}: {
  imageUrl: string | null;
  audioUrl: string | null;
  t: T;
}) {
  if (!imageUrl && !audioUrl) return null;

  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 shadow-card space-y-4">
      <p className="text-xs font-semibold text-muted">
        {t("attach.heading")}
      </p>

      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt="Diary photo"
          decoding="async"
          // img-loading: a soft moving tint behind the photo, visible only
          // until its pixels arrive — so a slow photo reads as "loading",
          // not as an empty white box.
          className="img-loading w-full max-w-sm rounded-2xl object-cover"
        />
      )}

      {audioUrl && (
        <div className="space-y-1">
          <p className="text-xs font-semibold text-pine">{t("diary.voiceLabel")}</p>
          <audio controls src={audioUrl} className="w-full max-w-sm" />
        </div>
      )}
    </div>
  );
}
