import type { Book } from "../../api/types";

// Sample book for component tests. Matches the first doc in searchResponse.json
// and the work in workResponse.json.
const bookWithCover: Book = {
  id: "/works/OL8400950W",
  title: "The Blade Itself",
  author: ["Joe Abercrombie"],
  publishedYear: 2001,
  coverImage:
    "https://covers.openlibrary.org/b/id/14543422-M.jpg?default=false",
};

export { bookWithCover };
