function parseRating({
  rating,
  numRatings,
}: {
  rating: string | number;
  numRatings: string | number;
}) {
  const count = Number.parseInt(String(numRatings), 10);
  const average = Number.parseFloat(String(rating));

  const hasRatings =
    Number.isFinite(count) && count > 0 && Number.isFinite(average);

  // The dataset uses 0.0 for books without ratings. We store NULL instead, so unrated books are not mistaken for books with the worst rating.
  return {
    rating: hasRatings && average > 0 ? average : null,
    numRatings: Number.isFinite(count) ? count : null,
  };
}

export { parseRating };
