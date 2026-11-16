import { StarIcon } from "lucide-react";

const MAX_RATING = 5;

// Uses span elements for grouping inline content, styling, and positioning the
// rating stars. No more suitable semantic HTML elements exist for these purposes.
function BookRating({
  rating,
  numRatings,
}: {
  rating?: number | null;
  numRatings?: number | null;
}) {
  const value = rating ?? 0;
  const count = numRatings ?? 0;
  const countLabel = `${count} ${count === 1 ? "rating" : "ratings"}`;

  return (
    <p className="flex flex-col gap-1 text-sm text-center">
      <span className="flex justify-center items-center gap-2">
        <span className="flex items-center gap-0.5" aria-hidden="true">
          {Array.from({ length: MAX_RATING }, (_, i) => {
            const fill = Math.max(value - i, 0);

            return (
              <span key={i} className="relative size-5">
                <StarIcon className="absolute inset-0 size-5 text-muted-foreground/40" />
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <StarIcon className="size-5 fill-amber-400 text-amber-400" />
                </span>
              </span>
            );
          })}
        </span>
        <span className="sr-only">Rated</span>
        <data value={value} className="font-medium">
          {value.toFixed(2)}
        </data>
        <span className="sr-only">out of {MAX_RATING},</span>
      </span>
      <span className="text-muted-foreground">{countLabel}</span>
    </p>
  );
}

export { BookRating };
