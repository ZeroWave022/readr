interface BookFilters {
  genres?: string[];
  language?: string;
  bookFormat?: string;
  pages?: { min?: number; max?: number };
  minRatings?: number;
}

export { type BookFilters };
