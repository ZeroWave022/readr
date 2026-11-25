// Make sure this matches the minimum password length set in backend/src/auth/index.ts
const MIN_PASSWORD_LENGTH = 8;

// Make sure this matches EXAMPLE_USER_EMAIL in backend/src/auth/index.ts
const EXAMPLE_USER_EMAIL = "user@example.com";
const EXAMPLE_USER_PASSWORD = "password";

// Default number of books shown on a page
const BOOK_PAGE_LIMIT = 12;

// Default number of favorite books shown on a page
const FAVORITE_BOOKS_PAGE_LIMIT = 3;

// The minimum number of ratings for a book to not be considered obscure.
// Used for top-rated books and when sorting by highest rating
const MIN_RATINGS = 10_000;

// Make sure these match the limits in backend/src/schema/books/resolvers/Query/searchBooks.ts
const MAX_QUERY_LENGTH = 200;
const MAX_GENRES = 15;

// GraphQL Int is 32-bit, so the offset (page - 1) * BOOK_PAGE_LIMIT must stay below 2^31.
const MAX_PAGE = Math.floor((2 ** 31 - 1) / BOOK_PAGE_LIMIT);

// Make sure this matches MAX_COMMENT_LENGTH in backend/src/schema/reviews/resolvers/Mutation/upsertReview.ts
const MAX_REVIEW_COMMENT_LENGTH = 2000;

export {
  MIN_PASSWORD_LENGTH,
  EXAMPLE_USER_EMAIL,
  EXAMPLE_USER_PASSWORD,
  BOOK_PAGE_LIMIT,
  FAVORITE_BOOKS_PAGE_LIMIT,
  MIN_RATINGS,
  MAX_REVIEW_COMMENT_LENGTH,
  MAX_QUERY_LENGTH,
  MAX_GENRES,
  MAX_PAGE,
};
