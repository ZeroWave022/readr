import type { Book } from "~/hooks/useBook";
import type {
  BookQuery,
  SearchBooksQuery,
} from "~/api/types/graphql.generated";

// A book as components receive it, after the hooks have mapped the API response.
const bookWithCover: Book = {
  __typename: "Book",
  id: "1",
  isbn: "9781591025948",
  title: "The Blade Itself",
  description: null,
  language: "English",
  rating: null,
  numRatings: null,
  authors: ["Joe Abercrombie"],
  publishedYear: 2001,
  coverImgUrl:
    "https://covers.openlibrary.org/b/id/14543422-M.jpg?default=false",
};

type ApiSearchBook = SearchBooksQuery["searchBooks"]["books"][number];

// Books as the GraphQL API returns them from the searchBooks query.
const apiSearchBooks: ApiSearchBook[] = [
  {
    __typename: "Book",
    id: 1,
    title: "The Blade Itself",
    author: "Joe Abercrombie",
    publishDate: "2006-05-04",
    coverImgUrl: null,
    rating: 4.15,
    numRatings: 312505,
  },
  {
    __typename: "Book",
    id: 2,
    title: "Before They Are Hanged",
    author: "Joe Abercrombie",
    publishDate: "2007-03-15",
    coverImgUrl: null,
    rating: 4.27,
    numRatings: 125020,
  },
  {
    __typename: "Book",
    id: 3,
    title: "Good Omens",
    author: "Terry Pratchett, Neil Gaiman",
    publishDate: "1990",
    coverImgUrl: null,
    rating: null,
    numRatings: null,
  },
];

// The first search result as the API returns it from the book query.
const apiBook: NonNullable<BookQuery["book"]> = {
  __typename: "Book",
  id: 1,
  isbn: "9781591025948",
  title: "The Blade Itself",
  author: "Joe Abercrombie",
  language: "English",
  publishDate: "2006-05-04",
  coverImgUrl: null,
  description:
    "Logen Ninefingers, infamous barbarian, has finally run out of luck.",
  rating: 4.2,
  numRatings: 1234,
};

export { apiBook, apiSearchBooks, bookWithCover };
