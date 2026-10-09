export interface Book {
  id: string;
  title: string;
  author: string[];
  publishedYear?: number;
  coverImage?: string;
}

export interface BookFilters {
  author?: string;
  subject?: string;
  place?: string;
  person?: string;
  language?: string;
  publisher?: string;
}

