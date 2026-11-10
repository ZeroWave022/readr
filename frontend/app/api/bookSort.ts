// The sorting options users can choose between. The key is what we store in the
// URL (?sort=rating_desc), and the other fields are what we send to the API.
const BOOK_SORTS = {
  num_ratings_desc: {
    label: "Most ratings",
    sortBy: "NUM_RATINGS",
    sortDirection: "DESC",
  },
  rating_desc: {
    label: "Rating: high to low",
    sortBy: "RATING",
    sortDirection: "DESC",
  },
  rating_asc: {
    label: "Rating: low to high",
    sortBy: "RATING",
    sortDirection: "ASC",
  },
  title_asc: {
    label: "Title: A-Z",
    sortBy: "TITLE",
    sortDirection: "ASC",
  },
  title_desc: {
    label: "Title: Z-A",
    sortBy: "TITLE",
    sortDirection: "DESC",
  },
  publish_year_desc: {
    label: "Publish date: newest first",
    sortBy: "PUBLISH_YEAR",
    sortDirection: "DESC",
  },
  publish_year_asc: {
    label: "Publish date: oldest first",
    sortBy: "PUBLISH_YEAR",
    sortDirection: "ASC",
  },
  pages_asc: {
    label: "Pages: short to long",
    sortBy: "PAGES",
    sortDirection: "ASC",
  },
  pages_desc: {
    label: "Pages: long to short",
    sortBy: "PAGES",
    sortDirection: "DESC",
  },
} as const;

type BookSortKey = keyof typeof BOOK_SORTS;

// Returns undefined for missing or unknown values, so a hand-edited URL
// falls back to the default order instead of causing an error.
function parseBookSort(value: string | null): BookSortKey | undefined {
  return value !== null && Object.hasOwn(BOOK_SORTS, value)
    ? (value as BookSortKey)
    : undefined;
}

export { BOOK_SORTS, parseBookSort, type BookSortKey };
