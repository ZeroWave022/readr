import type { Book } from "~/api/types";

interface BookCoverProps {
  book: Book;
}

function BookCover({ book }: BookCoverProps) {
  return book.coverImage ? (
    <figure className="px-6 py-3 contain-content">
      <picture className="block overflow-hidden">
        <img
          src={book.coverImage}
          alt={`Book cover of ${book.title}`}
          className="w-full object-contain transition-transform duration-200 group-hover:scale-103"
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
