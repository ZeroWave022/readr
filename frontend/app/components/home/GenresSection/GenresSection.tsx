import { Link } from "react-router";

import { RevealSection } from "~/components/home/RevealSection/RevealSection";
import { buttonVariants } from "~/components/ui/Button";
import { Skeleton } from "~/components/ui/Skeleton";
import { useBookFilters } from "~/hooks/useBookFilters";
import { cn } from "~/lib/utils";

const GENRE_LIMIT = 12;

function GenresSection() {
  // The API sorts genres by how many books they have, so these are also the most popular
  const { genres, loading, error } = useBookFilters();

  return (
    <RevealSection
      aria-labelledby="genres-heading"
      className="mx-auto flex max-w-300 flex-col gap-6 px-10 py-12"
    >
      <hgroup>
        <h2 id="genres-heading" className="text-3xl tracking-tight">
          Popular genres
        </h2>
        <p className="text-muted-foreground">
          Jump straight into what you feel like reading.
        </p>
      </hgroup>

      {loading ? (
        <ul aria-label="Loading genres" className="flex flex-wrap gap-3">
          {Array.from({ length: GENRE_LIMIT }, (_, index) => (
            <li key={index}>
              <Skeleton className="h-9 w-28 rounded-full" />
            </li>
          ))}
        </ul>
      ) : error || genres.length === 0 ? (
        <p role="alert">Could not load the genres right now.</p>
      ) : (
        <ul className="flex flex-wrap gap-3">
          {genres.slice(0, GENRE_LIMIT).map((genre) => (
            <li key={genre}>
              <Link
                to={{
                  pathname: "/books",
                  search: new URLSearchParams({ genres: genre }).toString(),
                }}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full px-4 motion-safe:hover:-translate-y-0.5 hover:shadow-md",
                )}
              >
                {genre}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </RevealSection>
  );
}

export { GenresSection };
