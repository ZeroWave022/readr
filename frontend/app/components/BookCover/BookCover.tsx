import type { SearchBook } from "~/hooks/useSearchBooks";

interface BookCoverProps {
  book: SearchBook;
  // "lazy" lets the browser skip covers far outside the screen until the user
  // scrolls near them. Use "eager" for a cover that is visible right away.
  loading?: "lazy" | "eager";
}

function BookCover({ book, loading = "lazy" }: BookCoverProps) {
  return book.coverImgUrl ? (
    <figure className="mx-6 my-3 aspect-2/3 contain-content">
      <picture className="block h-full overflow-hidden">
        <img
          src={book.coverImgUrl}
          alt={`Book cover of ${book.title}`}
          loading={loading}
          className="size-full object-cover transition-transform duration-200 group-hover:scale-103"
        />
      </picture>
    </figure>
  ) : (
    <p className="flex items-center justify-center mx-6 my-3 aspect-2/3 rounded-md bg-background text-center text-sm">
      No cover available
    </p>
  );
}

export { BookCover };
