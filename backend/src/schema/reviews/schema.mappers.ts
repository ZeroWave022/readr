import type { SelectUser } from "~/db/schema/auth";
import type { SelectBook } from "~/db/schema/books";
import type { SelectBookReview } from "~/db/schema/reviews";

// Resolvers return the DB row for a review. The user and book can be
// loaded together with the review, otherwise the Review field resolvers fetch them.
export type ReviewMapper = SelectBookReview & {
  user?: SelectUser | null;
  book?: SelectBook | null;
};
