import { useState } from "react";
import { Link } from "react-router";
import { ArrowRightIcon } from "lucide-react";
import { BookCard } from "~/components/BookCard/BookCard";
import { RevealSection } from "~/components/home/RevealSection/RevealSection";
import { Skeleton } from "~/components/ui/Skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/Tabs";
import { useFavoriteBooks, useFavoriteStatus } from "~/hooks/useFavoriteBooks";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { HOME_MIN_RATINGS } from "~/lib/constants";

const RECOMMENDATION_LIMIT = 4;
const BOOK_GRID =
  "grid grid-cols-4 gap-4 max-[1200px]:grid-cols-3 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1";

function ForYouSection() {
  const favorites = useFavoriteBooks({ page: 1 });
  const favoriteStatus = useFavoriteStatus({ enabled: true });
  const [selectedGenre, setSelectedGenre] = useState<string>();

  // Saving a book refetches the favorites.
  // We keep the initial favorites so things do not change while the user is adding/removing favorites.
  const [initialFavorites, setInitialFavorites] = useState<{
    topGenres: string[];
    bookIds: number[];
  }>();

  if (!initialFavorites && !favorites.loading && !favoriteStatus.loading) {
    setInitialFavorites({
      topGenres: favorites.topGenres,
      bookIds: favoriteStatus.favoriteBookIds,
    });
  }

  const topGenres = initialFavorites?.topGenres ?? [];
  const genre = selectedGenre ?? topGenres.at(0);

  const { books, loading } = useSearchBooks({
    filters: {
      genres: genre ? [genre] : undefined,
      minRatings: HOME_MIN_RATINGS,
    },
    title: "",
    // Fetch extra, since books the user has already saved are left out.
    limit: RECOMMENDATION_LIMIT * 3,
    offset: 0,
    sort: "rating_desc",
    enabled: genre !== undefined,
  });

  // Users without favorites have no taste to base recommendations on yet.
  if (!genre) {
    return null;
  }

  const recommendations = (books ?? [])
    .filter((book) => !initialFavorites?.bookIds.includes(Number(book.id)))
    .slice(0, RECOMMENDATION_LIMIT);

  const genreSearch = new URLSearchParams({
    genres: genre,
    sort: "rating_desc",
    minRatings: String(HOME_MIN_RATINGS),
  }).toString();

  const recommendationList = loading ? (
    <ul aria-label="Loading recommendations" className={BOOK_GRID}>
      {Array.from({ length: RECOMMENDATION_LIMIT }, (_, index) => (
        <li key={index}>
          <Skeleton className="aspect-2/3" />
        </li>
      ))}
    </ul>
  ) : recommendations.length > 0 ? (
    <ul className={BOOK_GRID}>
      {recommendations.map((book) => (
        <li key={book.id}>
          <BookCard book={book} searchListParams={genreSearch} />
        </li>
      ))}
    </ul>
  ) : (
    <p role="status">
      You have already saved the top {genre} books. Nice taste!
    </p>
  );

  return (
    <RevealSection
      aria-labelledby="for-you-heading"
      className="mx-auto flex max-w-300 flex-col gap-6 px-10 py-12"
    >
      <header className="flex flex-wrap items-end justify-between gap-4">
        <hgroup>
          <h2 id="for-you-heading" className="text-3xl tracking-tight">
            Because you like {genre}
          </h2>
          <p className="text-muted-foreground">
            Highly rated books from your favorite genres.
          </p>
        </hgroup>
        <Link
          to={{ pathname: "/books", search: genreSearch }}
          className="flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline dark:text-blue-300"
        >
          More {genre} <ArrowRightIcon className="size-4" />
        </Link>
      </header>

      {topGenres.length > 1 ? (
        <Tabs
          value={genre}
          onValueChange={(value) => {
            if (typeof value === "string") {
              setSelectedGenre(value);
            }
          }}
          className="gap-6"
        >
          <TabsList aria-label="Your favorite genres">
            {topGenres.map((topGenre) => (
              <TabsTrigger key={topGenre} value={topGenre} className="px-3">
                {topGenre}
              </TabsTrigger>
            ))}
          </TabsList>
          {topGenres.map((topGenre) => (
            <TabsContent key={topGenre} value={topGenre}>
              {recommendationList}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        recommendationList
      )}
    </RevealSection>
  );
}

export { ForYouSection };
