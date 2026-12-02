import { redirect } from "next/navigation";

/**
 * /flashcards — retired. The spaced-review feature was removed; the words it
 * drew from are still on the vocabulary page, so an old bookmark or link
 * lands there rather than on a 404.
 *
 * The SRS tables (vocab_review_settings, the review columns) are left in the
 * database untouched — dropping them is a schema change, run by hand if ever.
 */
export default function FlashcardsPage() {
  redirect("/vocabulary");
}
