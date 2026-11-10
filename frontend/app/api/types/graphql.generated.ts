/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type BookSortField =
  | 'ID'
  | 'NUM_RATINGS'
  | 'PAGES'
  | 'PUBLISH_YEAR'
  | 'RATING'
  | 'RELEVANCE'
  | 'TITLE';

export type SortDirection =
  | 'ASC'
  | 'DESC';

export type BookQueryVariables = Exact<{
  id: number;
}>;


export type BookQuery = { book: { __typename: 'Book', id: number, isbn: string, title: string, author: string, language: string | null, publishYear: number | null, coverImgUrl: string | null, description: string | null, rating: number | null, numRatings: number | null } | null };

export type BookFiltersQueryVariables = Exact<{ [key: string]: never; }>;


export type BookFiltersQuery = { genres: Array<string>, languages: Array<string>, bookFormats: Array<string> };

export type FavoriteBooksQueryVariables = Exact<{
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type FavoriteBooksQuery = { favoriteGenres: Array<string>, favoriteBooks: { __typename: 'BookSearchResult', totalCount: number, books: Array<{ __typename: 'Book', id: number, title: string, author: string, publishYear: number | null, coverImgUrl: string | null, rating: number | null, numRatings: number | null }> } };

export type FavoriteBookIdsQueryVariables = Exact<{ [key: string]: never; }>;


export type FavoriteBookIdsQuery = { favoriteBookIds: Array<number> };

export type AddFavoriteBookMutationVariables = Exact<{
  bookId: number;
}>;


export type AddFavoriteBookMutation = { addFavoriteBook: { __typename: 'Book', id: number } };

export type RemoveFavoriteBookMutationVariables = Exact<{
  bookId: number;
}>;


export type RemoveFavoriteBookMutation = { removeFavoriteBook: boolean };

export type SearchBooksQueryVariables = Exact<{
  title?: string | null | undefined;
  fuzzy?: boolean | null | undefined;
  genres?: Array<string> | string | null | undefined;
  language?: string | null | undefined;
  bookFormat?: string | null | undefined;
  minPages?: number | null | undefined;
  maxPages?: number | null | undefined;
  minRatings?: number | null | undefined;
  sortBy?: BookSortField | null | undefined;
  sortDirection?: SortDirection | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type SearchBooksQuery = { searchBooks: { __typename: 'BookSearchResult', totalCount: number, books: Array<{ __typename: 'Book', id: number, title: string, author: string, publishYear: number | null, coverImgUrl: string | null, rating: number | null, numRatings: number | null }> } };
