// Make sure this matches the minimum password length set in backend/src/auth/index.ts
const MIN_PASSWORD_LENGTH = 8;

// Default number of books shown on a page
const BOOK_PAGE_LIMIT = 12;

// The minimum number of ratings of books on the home page.
const HOME_MIN_RATINGS = 10_000;

export { MIN_PASSWORD_LENGTH, BOOK_PAGE_LIMIT, HOME_MIN_RATINGS };
