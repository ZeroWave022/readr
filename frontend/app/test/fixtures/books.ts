import type { Book } from "~/hooks/useBook";

// Sample book for component tests.
const bookWithCover: Book = {
  id: "OL8400950W",
  title: "The Blade Itself",
  authors: ["Joe Abercrombie"],
  publishedYear: 2001,
  coverImgUrl:
    "https://covers.openlibrary.org/b/id/14543422-M.jpg?default=false",
};

export { bookWithCover };
