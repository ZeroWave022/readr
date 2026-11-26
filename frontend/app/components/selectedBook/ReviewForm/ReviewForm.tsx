import { useState } from "react";
import z from "zod";

import {
  STAR_RATING_OPTIONS,
  StarRatingOption,
} from "~/components/StarRating/StarRating";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/AlertDialog";
import { Button } from "~/components/ui/Button";
import { FieldError, FieldGroup } from "~/components/ui/Field";
import { toast } from "~/components/ui/Toast";
import { useAppForm } from "~/hooks/useAppForm";
import { useReviewMutations } from "~/hooks/useReviews";
import { MAX_REVIEW_COMMENT_LENGTH } from "~/lib/constants";

const reviewFormSchema = z.object({
  rating: z.string().min(1, "Choose a rating."),
  comment: z
    .string()
    .max(
      MAX_REVIEW_COMMENT_LENGTH,
      `Comment must be at most ${MAX_REVIEW_COMMENT_LENGTH} characters.`,
    ),
});

interface ReviewFormProps {
  bookId: string;
  bookTitle: string;
  review: { rating: number; comment?: string | null } | null;
}

function ReviewForm({ bookId, bookTitle, review }: ReviewFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const { upsertReview, deleteReview, saving } = useReviewMutations({
    bookId,
  });

  const form = useAppForm({
    defaultValues: {
      rating: review ? String(review.rating) : "",
      comment: review?.comment ?? "",
    },
    validators: {
      onSubmit: reviewFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        await upsertReview({
          rating: Number(value.rating),
          comment: value.comment.trim(),
          isNew: !review,
        });
      } catch {
        setServerError("Could not save your review. Please try again.");
        return;
      }

      toast.add({
        description: review
          ? "Your review has been updated."
          : "Your review has been posted.",
        type: "success",
      });
    },
  });

  const handleDelete = async () => {
    try {
      await deleteReview();
      setDeleteDialogOpen(false);
      toast.add({
        description: "Your review has been deleted.",
        type: "success",
      });
    } catch {
      toast.add({
        description: "Could not delete your review. Please try again.",
        type: "error",
      });
    }
  };

  return (
    <form.AppForm>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.AppField name="rating">
            {(field) => (
              <field.RadioGroupField
                label="Your rating"
                options={STAR_RATING_OPTIONS}
                renderOption={(option, state) => (
                  <StarRatingOption value={option.value} {...state} />
                )}
              />
            )}
          </form.AppField>
          <form.AppField name="comment">
            {(field) => (
              <field.TextareaField
                label="Comment (optional)"
                placeholder={`What did you think of ${bookTitle}?`}
                description={`${field.state.value.length}/${MAX_REVIEW_COMMENT_LENGTH} characters.`}
              />
            )}
          </form.AppField>
          <FieldError>{serverError}</FieldError>
        </FieldGroup>
        {/* The div wrapper groups the form action buttons */}
        <div className="flex flex-wrap gap-2">
          <form.SubmitButton>
            {review ? "Update review" : "Post review"}
          </form.SubmitButton>
          {review && (
            <AlertDialog
              open={deleteDialogOpen}
              onOpenChange={setDeleteDialogOpen}
            >
              <AlertDialogTrigger
                render={
                  <Button type="button" variant="outline" disabled={saving} />
                }
              >
                Delete review
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Do you want to delete your review?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Your rating and comment of {bookTitle} will be removed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    disabled={saving}
                    onClick={() => void handleDelete()}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </form>
    </form.AppForm>
  );
}

export { ReviewForm };
