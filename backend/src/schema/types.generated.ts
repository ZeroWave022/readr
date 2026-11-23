import type { GraphQLResolveInfo } from 'graphql';
import type { BookMapper, BookFacetsMapper } from './books/schema.mappers';
import type { ReviewMapper } from './reviews/schema.mappers';
import type { ApolloContext } from '~/index';
export type Maybe<T> = T | null | undefined;
export type InputMaybe<T> = T | null | undefined;
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type EnumResolverSignature<T, AllowedValues = any> = { [key in keyof T]?: AllowedValues };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type Book = {
  __typename?: 'Book';
  author: Scalars['String']['output'];
  bookFormat?: Maybe<Scalars['String']['output']>;
  coverImgUrl?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  edition?: Maybe<Scalars['String']['output']>;
  genres: Array<Scalars['String']['output']>;
  id: Scalars['Int']['output'];
  isbn: Scalars['String']['output'];
  language?: Maybe<Scalars['String']['output']>;
  numRatings?: Maybe<Scalars['Int']['output']>;
  pages: Scalars['Int']['output'];
  publishDate?: Maybe<Scalars['String']['output']>;
  publishYear?: Maybe<Scalars['Int']['output']>;
  publisher?: Maybe<Scalars['String']['output']>;
  rating?: Maybe<Scalars['Float']['output']>;
  series?: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
};

/** Only options with at least one book are included, most books first */
export type BookFacets = {
  __typename?: 'BookFacets';
  bookFormats: Array<FacetValue>;
  genres: Array<FacetValue>;
  languages: Array<FacetValue>;
};

export type BookSearchResult = {
  __typename?: 'BookSearchResult';
  books: Array<Book>;
  totalCount: Scalars['Int']['output'];
};

export type BookSortField =
  | 'ID'
  | 'NUM_RATINGS'
  | 'PAGES'
  | 'PUBLISH_YEAR'
  | 'RATING'
  | 'RELEVANCE'
  | 'TITLE';

/** A filter option and the number of books it gives */
export type FacetValue = {
  __typename?: 'FacetValue';
  count: Scalars['Int']['output'];
  value: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  addFavoriteBook: Book;
  /** Delete the logged-in user's review of a book. Returns the book with its updated rating. */
  deleteReview: Book;
  removeFavoriteBook: Scalars['Boolean']['output'];
  /** Create the logged-in user's review of a book, or update it if it already exists. */
  upsertReview: Review;
};


export type MutationaddFavoriteBookArgs = {
  bookId: Scalars['Int']['input'];
};


export type MutationdeleteReviewArgs = {
  bookId: Scalars['Int']['input'];
};


export type MutationremoveFavoriteBookArgs = {
  bookId: Scalars['Int']['input'];
};


export type MutationupsertReviewArgs = {
  bookId: Scalars['Int']['input'];
  comment?: InputMaybe<Scalars['String']['input']>;
  rating: Scalars['Int']['input'];
};

export type Query = {
  __typename?: 'Query';
  book?: Maybe<Book>;
  /**
   * The filter options that give results for a search, with the number of books
   * for each option. Takes the same filters as searchBooks.
   * Each list ignores its own filter, so the user can still switch to another
   * option. For example, the languages are counted as if no language was selected.
   */
  bookFacets: BookFacets;
  bookFormats: Array<Scalars['String']['output']>;
  /** Reviews of a book, newest first. */
  bookReviews: ReviewSearchResult;
  /** ID of every book the logged-in user that has been added to their favorites. */
  favoriteBookIds: Array<Scalars['Int']['output']>;
  /** Favorite books of the logged-in user, newest first. */
  favoriteBooks: BookSearchResult;
  /** The logged-in user's most common genres among their favorite books. */
  favoriteGenres: Array<Scalars['String']['output']>;
  genres: Array<Scalars['String']['output']>;
  languages: Array<Scalars['String']['output']>;
  /** The logged-in user's review of a book, or null if they have not reviewed it. */
  myReview?: Maybe<Review>;
  /** Reviews written by the logged-in user, newest first. */
  myReviews: ReviewSearchResult;
  searchBooks: BookSearchResult;
};


export type QuerybookArgs = {
  id: Scalars['Int']['input'];
};


export type QuerybookFacetsArgs = {
  author?: InputMaybe<Scalars['String']['input']>;
  bookFormat?: InputMaybe<Scalars['String']['input']>;
  fuzzy?: Scalars['Boolean']['input'];
  genres?: InputMaybe<Array<Scalars['String']['input']>>;
  language?: InputMaybe<Scalars['String']['input']>;
  maxPages?: InputMaybe<Scalars['Int']['input']>;
  minPages?: InputMaybe<Scalars['Int']['input']>;
  minRatings?: InputMaybe<Scalars['Int']['input']>;
  publisher?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  series?: InputMaybe<Scalars['String']['input']>;
};


export type QuerybookReviewsArgs = {
  bookId: Scalars['Int']['input'];
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
};


export type QueryfavoriteBooksArgs = {
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
};


export type QueryfavoriteGenresArgs = {
  limit?: Scalars['Int']['input'];
};


export type QuerymyReviewArgs = {
  bookId: Scalars['Int']['input'];
};


export type QuerymyReviewsArgs = {
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
};


export type QuerysearchBooksArgs = {
  author?: InputMaybe<Scalars['String']['input']>;
  bookFormat?: InputMaybe<Scalars['String']['input']>;
  fuzzy?: Scalars['Boolean']['input'];
  genres?: InputMaybe<Array<Scalars['String']['input']>>;
  language?: InputMaybe<Scalars['String']['input']>;
  limit?: Scalars['Int']['input'];
  maxPages?: InputMaybe<Scalars['Int']['input']>;
  minPages?: InputMaybe<Scalars['Int']['input']>;
  minRatings?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
  publisher?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  series?: InputMaybe<Scalars['String']['input']>;
  sortBy?: BookSortField;
  sortDirection?: SortDirection;
};

export type Review = {
  __typename?: 'Review';
  book: Book;
  comment?: Maybe<Scalars['String']['output']>;
  /** ISO 8601 timestamp */
  createdAt: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  rating: Scalars['Int']['output'];
  /** ISO 8601 timestamp */
  updatedAt: Scalars['String']['output'];
  user: ReviewAuthor;
};

export type ReviewAuthor = {
  __typename?: 'ReviewAuthor';
  id: Scalars['String']['output'];
  image?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type ReviewSearchResult = {
  __typename?: 'ReviewSearchResult';
  reviews: Array<Review>;
  totalCount: Scalars['Int']['output'];
};

export type SortDirection =
  | 'ASC'
  | 'DESC';



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Book: ResolverTypeWrapper<BookMapper>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  BookFacets: ResolverTypeWrapper<BookFacetsMapper>;
  BookSearchResult: ResolverTypeWrapper<Omit<BookSearchResult, 'books'> & { books: Array<ResolversTypes['Book']> }>;
  BookSortField: ResolverTypeWrapper<'RELEVANCE' | 'ID' | 'RATING' | 'TITLE' | 'NUM_RATINGS' | 'PAGES' | 'PUBLISH_YEAR'>;
  FacetValue: ResolverTypeWrapper<FacetValue>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Review: ResolverTypeWrapper<ReviewMapper>;
  ReviewAuthor: ResolverTypeWrapper<ReviewAuthor>;
  ReviewSearchResult: ResolverTypeWrapper<Omit<ReviewSearchResult, 'reviews'> & { reviews: Array<ResolversTypes['Review']> }>;
  SortDirection: ResolverTypeWrapper<'ASC' | 'DESC'>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Book: BookMapper;
  String: Scalars['String']['output'];
  Int: Scalars['Int']['output'];
  Float: Scalars['Float']['output'];
  BookFacets: BookFacetsMapper;
  BookSearchResult: Omit<BookSearchResult, 'books'> & { books: Array<ResolversParentTypes['Book']> };
  FacetValue: FacetValue;
  Mutation: Record<PropertyKey, never>;
  Boolean: Scalars['Boolean']['output'];
  Query: Record<PropertyKey, never>;
  Review: ReviewMapper;
  ReviewAuthor: ReviewAuthor;
  ReviewSearchResult: Omit<ReviewSearchResult, 'reviews'> & { reviews: Array<ResolversParentTypes['Review']> };
};

export type BookResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['Book'] = ResolversParentTypes['Book']> = {
  author?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  bookFormat?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  coverImgUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  edition?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  genres?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  isbn?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  language?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  numRatings?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pages?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  publishDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  publishYear?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  publisher?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rating?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  series?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type BookFacetsResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['BookFacets'] = ResolversParentTypes['BookFacets']> = {
  bookFormats?: Resolver<Array<ResolversTypes['FacetValue']>, ParentType, ContextType>;
  genres?: Resolver<Array<ResolversTypes['FacetValue']>, ParentType, ContextType>;
  languages?: Resolver<Array<ResolversTypes['FacetValue']>, ParentType, ContextType>;
};

export type BookSearchResultResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['BookSearchResult'] = ResolversParentTypes['BookSearchResult']> = {
  books?: Resolver<Array<ResolversTypes['Book']>, ParentType, ContextType>;
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type BookSortFieldResolvers = EnumResolverSignature<{ ID?: any, NUM_RATINGS?: any, PAGES?: any, PUBLISH_YEAR?: any, RATING?: any, RELEVANCE?: any, TITLE?: any }, ResolversTypes['BookSortField']>;

export type FacetValueResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['FacetValue'] = ResolversParentTypes['FacetValue']> = {
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MutationResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  addFavoriteBook?: Resolver<ResolversTypes['Book'], ParentType, ContextType, RequireFields<MutationaddFavoriteBookArgs, 'bookId'>>;
  deleteReview?: Resolver<ResolversTypes['Book'], ParentType, ContextType, RequireFields<MutationdeleteReviewArgs, 'bookId'>>;
  removeFavoriteBook?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationremoveFavoriteBookArgs, 'bookId'>>;
  upsertReview?: Resolver<ResolversTypes['Review'], ParentType, ContextType, RequireFields<MutationupsertReviewArgs, 'bookId' | 'rating'>>;
};

export type QueryResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  book?: Resolver<Maybe<ResolversTypes['Book']>, ParentType, ContextType, RequireFields<QuerybookArgs, 'id'>>;
  bookFacets?: Resolver<ResolversTypes['BookFacets'], ParentType, ContextType, RequireFields<QuerybookFacetsArgs, 'fuzzy'>>;
  bookFormats?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  bookReviews?: Resolver<ResolversTypes['ReviewSearchResult'], ParentType, ContextType, RequireFields<QuerybookReviewsArgs, 'bookId' | 'limit' | 'offset'>>;
  favoriteBookIds?: Resolver<Array<ResolversTypes['Int']>, ParentType, ContextType>;
  favoriteBooks?: Resolver<ResolversTypes['BookSearchResult'], ParentType, ContextType, RequireFields<QueryfavoriteBooksArgs, 'limit' | 'offset'>>;
  favoriteGenres?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType, RequireFields<QueryfavoriteGenresArgs, 'limit'>>;
  genres?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  languages?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  myReview?: Resolver<Maybe<ResolversTypes['Review']>, ParentType, ContextType, RequireFields<QuerymyReviewArgs, 'bookId'>>;
  myReviews?: Resolver<ResolversTypes['ReviewSearchResult'], ParentType, ContextType, RequireFields<QuerymyReviewsArgs, 'limit' | 'offset'>>;
  searchBooks?: Resolver<ResolversTypes['BookSearchResult'], ParentType, ContextType, RequireFields<QuerysearchBooksArgs, 'fuzzy' | 'limit' | 'offset' | 'sortBy' | 'sortDirection'>>;
};

export type ReviewResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['Review'] = ResolversParentTypes['Review']> = {
  book?: Resolver<ResolversTypes['Book'], ParentType, ContextType>;
  comment?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  rating?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['ReviewAuthor'], ParentType, ContextType>;
};

export type ReviewAuthorResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['ReviewAuthor'] = ResolversParentTypes['ReviewAuthor']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  image?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ReviewSearchResultResolvers<ContextType = ApolloContext, ParentType extends ResolversParentTypes['ReviewSearchResult'] = ResolversParentTypes['ReviewSearchResult']> = {
  reviews?: Resolver<Array<ResolversTypes['Review']>, ParentType, ContextType>;
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type SortDirectionResolvers = EnumResolverSignature<{ ASC?: any, DESC?: any }, ResolversTypes['SortDirection']>;

export type Resolvers<ContextType = ApolloContext> = {
  Book?: BookResolvers<ContextType>;
  BookFacets?: BookFacetsResolvers<ContextType>;
  BookSearchResult?: BookSearchResultResolvers<ContextType>;
  BookSortField?: BookSortFieldResolvers;
  FacetValue?: FacetValueResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Review?: ReviewResolvers<ContextType>;
  ReviewAuthor?: ReviewAuthorResolvers<ContextType>;
  ReviewSearchResult?: ReviewSearchResultResolvers<ContextType>;
  SortDirection?: SortDirectionResolvers;
};

