export interface Book {
  id: string;
  title: string;
  author: string[];
  publishedYear?: number;
  coverImage?: string;
}

export interface BookFilters {
  genres?: string[];
  language?: string;
  bookFormat?: string;
  pages?: { min?: number; max?: number };
}
