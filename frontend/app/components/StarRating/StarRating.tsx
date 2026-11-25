import { StarIcon } from "lucide-react";

import { cn } from "~/lib/utils";

const MAX_STARS = 5;

function Star({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <StarIcon
      aria-hidden="true"
      className={cn(
        "size-5",
        filled ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40",
        className,
      )}
    />
  );
}

// Read-only whole star rating, e.g. the rating of a review.
// Spans are used for inline grouping and screen-reader text. No additional semantic elements are needed.
function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <Star key={i} filled={i < rating} className="size-4" />
      ))}
      <span className="sr-only">
        Rated {rating} out of {MAX_STARS}
      </span>
    </span>
  );
}

// One star in a star rating input. Used with RadioGroupField,
// which provides the radio button, label and keyboard navigation.
function StarRatingOption({
  value,
  selectedValue,
  hoveredValue,
}: {
  value: string;
  selectedValue: string;
  hoveredValue: string | null;
}) {
  // Fill every star up to the hovered star, or up to the selected star
  const highlighted = Number(hoveredValue ?? selectedValue) || 0;

  return (
    <Star
      filled={Number(value) <= highlighted}
      className="size-8 cursor-pointer transition-colors"
    />
  );
}

const STAR_RATING_OPTIONS = Array.from({ length: MAX_STARS }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1} ${i === 0 ? "star" : "stars"}`,
}));

export { StarRating, StarRatingOption, STAR_RATING_OPTIONS, MAX_STARS };
