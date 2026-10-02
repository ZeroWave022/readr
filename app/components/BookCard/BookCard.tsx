import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import type { Book } from "~/api/types";
import { Link, useSearchParams } from "react-router";

interface BookCardProps {
  book: Book;
}

function BookCard({ book }: BookCardProps) {
  const [searchParams] = useSearchParams();

  return (
    <article className="relative flex flex-col h-full box-border rounded-base border border-border bg-surface">
      <FavoriteButton book={book} />

      <Link
        to={{
          pathname: `/book/${book.id}`,
          search: searchParams.toString(),
        }}
        className="flex flex-1 flex-col h-full w-full cursor-pointer box-border rounded-base p-6 hover:border hover:border-theme"

        aria-label={`View details for ${book.title}`}
      >
        <BookCover book={book} />

        <section className="mt-4 text-[0.9rem]">
          <h3 className="mb-2 text-base">{book.title}</h3>
          <p>{book.author.join(", ")}</p>
          <p>{book.publishedYear ?? "Unknown"}</p>
        </section>
      </Link>
    </article>
  );
}

export { BookCard };
