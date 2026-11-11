import { gql, type TypedDocumentNode } from "@apollo/client";
import { skipToken, useQuery } from "@apollo/client/react";
import type { BookFilters } from "~/api/types";
import { BOOK_SORTS, type BookSortKey } from "~/api/bookSort";
import type {
  SearchBooksQuery,
  SearchBooksQueryVariables,
} from "~/api/types/graphql.generated";
import { yearFromPublishDate } from "~/api/yearFromPublishDate";

const SEARCH_BOOKS: TypedDocumentNode<
  SearchBooksQuery,
  SearchBooksQueryVariables
> = gql`
  query SearchBooks(
    $title: String
    $fuzzy: Boolean
    $genres: [String!]
    $language: String
    $bookFormat: String
    $minPages: Int
    $maxPages: Int
    $minRatings: Int
    $sortBy: BookSortField
    $sortDirection: SortDirection
    $limit: Int
    $offset: Int
  ) {
    searchBooks(
      title: $title
      fuzzy: $fuzzy
      genres: $genres
      language: $language
      bookFormat: $bookFormat
      minPages: $minPages
      maxPages: $maxPages
      minRatings: $minRatings
      sortBy: $sortBy
      sortDirection: $sortDirection
      limit: $limit
      offset: $offset
    ) {
      totalCount
      books {
        id
        title
        author
        publishDate
        coverImgUrl
        rating
        numRatings
      }
    }
  }
`;

function useSearchBooks({
  filters,
  title,
  fuzzy,
  limit,
  offset,
  sort,
  enabled = true,
}: {
  filters: BookFilters;
  title: string;
  fuzzy?: boolean;
  limit: number;
  offset: number;
  sort?: BookSortKey;
  enabled?: boolean;
}) {
  const { data, previousData, loading, error } = useQuery(
    SEARCH_BOOKS,
    enabled
      ? {
          variables: {
            title,
            fuzzy,
            genres: filters.genres,
            language: filters.language,
            bookFormat: filters.bookFormat,
            minPages: filters.pages?.min,
            maxPages: filters.pages?.max,
            minRatings: filters.minRatings,
            sortBy: sort && BOOK_SORTS[sort].sortBy,
            sortDirection: sort && BOOK_SORTS[sort].sortDirection,
            limit,
            offset,
          },
        }
      : skipToken,
  );

  // While new results load, keep the previous ones, so the page doesn't
  // flash a loading state on every change. A skipped query has no results
  const result = data ?? (enabled ? previousData : undefined);

  const books = result?.searchBooks.books.map((book) => {
    // Extract only the fields we modify, keep the rest in ...rest
    const { id, author, publishDate, ...rest } = book;

    return {
      id: String(id),
      authors: author.split(", "),
      publishedYear: yearFromPublishDate(publishDate),
      ...rest,
    };
  });

  return {
    books,
    totalCount: result?.searchBooks.totalCount ?? 0,
    loading,
    error,
  };
}

type SearchBook = NonNullable<
  ReturnType<typeof useSearchBooks>["books"]
>[number];

export { useSearchBooks, SEARCH_BOOKS, type SearchBook };
