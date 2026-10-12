import type { Book } from "~/api/types";

// Sample book for component tests.
const bookWithCover: Book = {
  id: "OL8400950W",
  title: "The Blade Itself",
  author: ["Joe Abercrombie"],
  publishedYear: 2001,
  coverImage:
    "https://covers.openlibrary.org/b/id/14543422-M.jpg?default=false",
};

export { bookWithCover };
