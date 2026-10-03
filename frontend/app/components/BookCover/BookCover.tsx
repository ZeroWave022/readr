import type { Book } from "~/api/types";

interface BookCoverProps {
  book: Book;
}

function BookCover({ book }: BookCoverProps) {
  return book.coverImage ? (
    <img
      src={book.coverImage}
      alt={`Book cover of ${book.title}`}
      className="w-full object-contain px-6 py-3"
    />
  ) : (
    <p className="flex items-center justify-center mx-6 my-3 aspect-2/3 rounded-base bg-background text-center text-sm text-theme">
      No cover available
    </p>
  );
}

export { BookCover };
