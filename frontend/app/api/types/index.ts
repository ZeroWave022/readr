interface BookFilters {
  genres?: string[];
  language?: string;
  bookFormat?: string;
  pages?: { min?: number; max?: number };
  minRatings?: number;
}

// An option in the genre, language or book format filter, and the number of
// books it gives for the current search
interface FilterOption {
  value: string;
  count: number;
}

export { type BookFilters, type FilterOption };
