import { gql, type TypedDocumentNode } from "@apollo/client";
import { skipToken, useMutation, useQuery } from "@apollo/client/react";
import type {
  AddFavoriteBookMutation,
  AddFavoriteBookMutationVariables,
  FavoriteBookIdsQuery,
  FavoriteBookIdsQueryVariables,
  FavoriteBooksQuery,
  FavoriteBooksQueryVariables,
  RemoveFavoriteBookMutation,
  RemoveFavoriteBookMutationVariables,
} from "~/api/types/graphql.generated";
import { yearFromPublishDate } from "~/api/yearFromPublishDate";
import { FAVORITE_BOOKS_PAGE_LIMIT } from "~/lib/constants";

const FAVORITE_BOOKS: TypedDocumentNode<
  FavoriteBooksQuery,
  FavoriteBooksQueryVariables
> = gql`
  query FavoriteBooks($limit: Int!, $offset: Int!) {
    favoriteBooks(limit: $limit, offset: $offset) {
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
    favoriteGenres
  }
`;

const FAVORITE_BOOK_IDS: TypedDocumentNode<
  FavoriteBookIdsQuery,
  FavoriteBookIdsQueryVariables
> = gql`
  query FavoriteBookIds {
    favoriteBookIds
  }
`;

const ADD_FAVORITE_BOOK: TypedDocumentNode<
  AddFavoriteBookMutation,
  AddFavoriteBookMutationVariables
> = gql`
  mutation AddFavoriteBook($bookId: Int!) {
    addFavoriteBook(bookId: $bookId) {
      id
    }
  }
`;

const REMOVE_FAVORITE_BOOK: TypedDocumentNode<
  RemoveFavoriteBookMutation,
  RemoveFavoriteBookMutationVariables
> = gql`
  mutation RemoveFavoriteBook($bookId: Int!) {
    removeFavoriteBook(bookId: $bookId)
  }
`;

function useFavoriteBooks({
  enabled = true,
  page,
}: {
  enabled?: boolean;
  page: number;
}) {
  const { data, loading, error } = useQuery(
    FAVORITE_BOOKS,
    enabled
      ? {
          variables: {
            limit: FAVORITE_BOOKS_PAGE_LIMIT,
            offset: (page - 1) * FAVORITE_BOOKS_PAGE_LIMIT,
          },
          // Favorites could be added on other pages, so we want to refetch our favorites when the user visits their profile page.
          fetchPolicy: "cache-and-network",
        }
      : skipToken,
  );

  const books = data?.favoriteBooks.books.map((book) => {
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
    totalCount: data?.favoriteBooks.totalCount ?? 0,
    topGenres: data?.favoriteGenres ?? [],
    loading,
    error,
  };
}

function useFavoriteStatus({ enabled }: { enabled: boolean }) {
  const { data, loading } = useQuery(FAVORITE_BOOK_IDS, { skip: !enabled });
  const favoriteBookIds = data?.favoriteBookIds ?? [];

  const options = {
    refetchQueries: [FAVORITE_BOOK_IDS, FAVORITE_BOOKS],
    awaitRefetchQueries: true,
  };
  const [addFavoriteBook, { loading: adding }] = useMutation(
    ADD_FAVORITE_BOOK,
    options,
  );
  const [removeFavoriteBook, { loading: removing }] = useMutation(
    REMOVE_FAVORITE_BOOK,
    options,
  );

  return {
    favoriteBookIds,
    loading,
    isFavorite: (bookId: string) => favoriteBookIds.includes(Number(bookId)),
    addFavoriteBook: (bookId: string) =>
      addFavoriteBook({ variables: { bookId: Number(bookId) } }),
    removeFavoriteBook: (bookId: string) =>
      removeFavoriteBook({ variables: { bookId: Number(bookId) } }),
    saving: adding || removing,
  };
}

export {
  useFavoriteBooks,
  useFavoriteStatus,
  FAVORITE_BOOKS,
  FAVORITE_BOOK_IDS,
  ADD_FAVORITE_BOOK,
  REMOVE_FAVORITE_BOOK,
};
