import { Link } from "react-router";
import { ArrowRightIcon } from "lucide-react";
import { BookCard } from "~/components/BookCard/BookCard";
import { RevealSection } from "~/components/home/RevealSection/RevealSection";
import { useFavoriteBooks, useFavoriteStatus } from "~/hooks/useFavoriteBooks";
import { useSearchBooks } from "~/hooks/useSearchBooks";

const RECOMMENDATION_LIMIT = 4;

function ForYouSection() {
  const { topGenres } = useFavoriteBooks({ page: 1 });
  const { isFavorite } = useFavoriteStatus({ enabled: true });
  const topGenre = topGenres.at(0);

  const { books } = useSearchBooks({
    filters: { genres: topGenre ? [topGenre] : undefined },
    title: "",
    // Fetch extra, since books the user has already saved are left out.
    limit: RECOMMENDATION_LIMIT * 3,
    offset: 0,
    sort: "rating_desc",
    enabled: topGenre !== undefined,
  });

  const recommendations = (books ?? [])
    .filter((book) => !isFavorite(book.id))
    .slice(0, RECOMMENDATION_LIMIT);

  // Users without favorites have no taste to base recommendations on yet.
  if (!topGenre || recommendations.length === 0) {
    return null;
  }

  return (
    <RevealSection
      aria-labelledby="for-you-heading"
      className="mx-auto flex max-w-300 flex-col gap-6 px-10 py-12"
    >
      <header className="flex flex-wrap items-end justify-between gap-4">
        <hgroup>
          <h2 id="for-you-heading" className="text-3xl tracking-tight">
            Because you like {topGenre}
          </h2>
          <p className="text-muted-foreground">
            Highly rated books from your favorite genre.
          </p>
        </hgroup>
        <Link
          to={{
            pathname: "/books",
            search: new URLSearchParams({
              genres: topGenre,
              sort: "rating_desc",
            }).toString(),
          }}
          className="flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline dark:text-blue-300"
        >
          More {topGenre} <ArrowRightIcon className="size-4" />
        </Link>
      </header>

      <ul className="grid grid-cols-4 gap-4 max-[1200px]:grid-cols-3 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1">
        {recommendations.map((book) => (
          <li key={book.id}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>
    </RevealSection>
  );
}

export { ForYouSection };
