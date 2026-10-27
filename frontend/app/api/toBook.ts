import type { Book } from "~/api/types";
import type {
  BookQuery,
  FavoriteBooksQuery,
  SearchBooksQuery,
} from "~/api/types/graphql.generated";

// This complicated regex is to extract the year from the
// publishDate string from the dataset we used in Kaggle.
// It's not perfect, and we should probably decide later if
// we want to extract the year in the upload script itself,
// and turn publishedDate from a string into one integer 'year'
// to be able to sort/filter by year.
function yearFromPublishDate(publishDate: string | null): number | undefined {
  const match = publishDate?.match(/\d{4}/);
  return match ? Number(match[0]) : undefined;
}

// Converts a book from our GraphQL API to the Book type used by the components.
export function toBook(
  book:
    | NonNullable<BookQuery["book"]>
    | NonNullable<SearchBooksQuery["searchBooks"]>["books"][number]
    | FavoriteBooksQuery["favoriteBooks"]["books"][number],
): Book {
  return {
    id: String(book.id),
    title: book.title,
    author: [book.author],
    publishedYear: yearFromPublishDate(book.publishDate),
    coverImage: book.coverImgUrl ?? undefined,
    rating: "rating" in book ? (book.rating ?? undefined) : undefined,
  };
}
