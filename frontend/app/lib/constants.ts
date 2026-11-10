// Make sure this matches the minimum password length set in backend/src/auth/index.ts
const MIN_PASSWORD_LENGTH = 8;

// Default number of books shown on a page
const BOOK_PAGE_LIMIT = 12;

// The minimum number of ratings for a book to not be considered obscure.
// Used for top-rated books and when sorting by highest rating
const MIN_RATINGS = 10_000;

export { MIN_PASSWORD_LENGTH, BOOK_PAGE_LIMIT, MIN_RATINGS };
