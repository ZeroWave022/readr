import type { SearchBook } from "~/hooks/useSearchBooks";

interface BookCoverProps {
  book: SearchBook;
  // "lazy" lets the browser skip covers far outside the screen until the user
  // scrolls near them. Use "eager" for a cover that is visible right away.
  loading?: "lazy" | "eager";
  // Hides the cover from screen readers when the title is next to it in the same
  // link, so the link's name starts with the title instead of repeating it.
  decorative?: boolean;
}

function BookCover({
  book,
  loading = "lazy",
  decorative = false,
}: BookCoverProps) {
  return book.coverImgUrl ? (
    <figure className="mx-6 my-3 aspect-2/3 contain-content">
      <picture className="block h-full overflow-hidden">
        <img
          src={book.coverImgUrl}
          alt={decorative ? "" : `Book cover of ${book.title}`}
          loading={loading}
          className="size-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-103"
        />
      </picture>
    </figure>
  ) : (
    <p
      aria-hidden={decorative || undefined}
      className="flex items-center justify-center mx-6 my-3 aspect-2/3 rounded-md bg-background text-center text-sm"
    >
      No cover available
    </p>
  );
}

export { BookCover };
