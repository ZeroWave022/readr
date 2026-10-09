import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import type { Book } from "~/api/types";

export const SEARCH_LIMIT = 12;

const SEARCH_BOOKS = gql`
  query SearchBooks($title: String, $limit: Int, $offset: Int) {
    searchBooks(title: $title, limit: $limit, offset: $offset) {
      totalCount
      books {
        id
        title
        author
        publishDate
        coverImgUrl
      }
    }
  }
`;

interface SearchBooksResponse {
  searchBooks: {
    totalCount: number;
    books: {
      id: number;
      title: string;
      author: string;
      publishDate: string | null;
      coverImgUrl: string | null;
    }[];
  };
}

type BackendBook = SearchBooksResponse["searchBooks"]["books"][number];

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

function toBook(book: BackendBook): Book {
  return {
    id: String(book.id),
    title: book.title,
    author: [book.author],
    publishedYear: yearFromPublishDate(book.publishDate),
    coverImage: book.coverImgUrl ?? undefined,
  };
}

export const useSearchBooks = (
  title: string,
  limit: number,
  offset: number,
) => {
  const { data, loading, error } = useQuery<SearchBooksResponse>(SEARCH_BOOKS, {
    variables: { title, limit, offset },
  });
  return {
    books: data?.searchBooks.books.map(toBook) ?? [],
    totalCount: data?.searchBooks.totalCount ?? 0,
    loading,
    error,
  };
};
