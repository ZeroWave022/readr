import { gql, type TypedDocumentNode } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { toBook } from "~/api/toBook";
import type {
  AddFavoriteBookMutation,
  AddFavoriteBookMutationVariables,
  FavoriteBooksQuery,
  FavoriteBooksQueryVariables,
  RemoveFavoriteBookMutation,
  RemoveFavoriteBookMutationVariables,
} from "~/api/types/graphql.generated";

export const FAVORITE_BOOKS: TypedDocumentNode<
  FavoriteBooksQuery,
  FavoriteBooksQueryVariables
> = gql`
  query FavoriteBooks {
    favoriteBooks {
      id
      title
      author
      publishDate
      coverImgUrl
      genres
    }
  }
`;

export const ADD_FAVORITE_BOOK: TypedDocumentNode<
  AddFavoriteBookMutation,
  AddFavoriteBookMutationVariables
> = gql`
  mutation AddFavoriteBook($bookId: Int!) {
    addFavoriteBook(bookId: $bookId) {
      id
    }
  }
`;

export const REMOVE_FAVORITE_BOOK: TypedDocumentNode<
  RemoveFavoriteBookMutation,
  RemoveFavoriteBookMutationVariables
> = gql`
  mutation RemoveFavoriteBook($bookId: Int!) {
    removeFavoriteBook(bookId: $bookId)
  }
`;

export const useFavoriteBooks = ({ enabled }: { enabled: boolean }) => {
  const { data, loading, error } = useQuery(FAVORITE_BOOKS, { skip: !enabled });
  const favoriteBooks = data?.favoriteBooks ?? [];

  // Refetching keeps every FavoriteButton and the profile page in sync.
  const options = {
    refetchQueries: [FAVORITE_BOOKS],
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

  const genreCounts = new Map<string, number>();
  for (const book of favoriteBooks) {
    for (const genre of book.genres) {
      genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
    }
  }

  const topGenres = [...genreCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([genre]) => genre);

  return {
    books: favoriteBooks.map(toBook),
    topGenres,
    loading,
    error,
    isFavorite: (bookId: string) =>
      favoriteBooks.some((book) => String(book.id) === bookId),
    addFavoriteBook: (bookId: string) =>
      addFavoriteBook({ variables: { bookId: Number(bookId) } }),
    removeFavoriteBook: (bookId: string) =>
      removeFavoriteBook({ variables: { bookId: Number(bookId) } }),
    saving: adding || removing,
  };
};
