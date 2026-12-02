/**
 * One short line to stand for a diary where the full text would be too much
 * at a glance (the feed, the home screen): its title if it has one, else its
 * first sentence, cut at about 40 characters.
 *
 * Learners — beginners above all — met walls of other people's Japanese on
 * those screens. The headline invites a tap; the text opens on request.
 */
export function diaryHeadline(title: string | null | undefined, text: string | null | undefined): string {
  const t = (title ?? "").trim();
  if (t) return t;
  const body = (text ?? "").trim();
  const first = body.split(/(?<=[。！？!?])|\n/u)[0]?.trim() ?? "";
  const chars = [...first];
  return chars.length > 40 ? `${chars.slice(0, 40).join("")}…` : first;
}
