export interface OpenLibrarySearchResponse {
  numFound: number;
  docs: OpenLibraryDoc[];
}

// Author, cover_i and first_publish_year are optional because they are not always available.
export interface OpenLibraryDoc {
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  key: string;
  title: string;
}

export interface BookSearchParams {
  query: string;
  fields?: string;
  sort?: string;
  lang?: string;
  limit?: number;
  page?: number;
  filters?: BookFilters;
}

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

// Claude helped figure out the type of the description field.
// It can either be a string or an object with a type and a value field.
// It can also be missing.
// Look at the workResponse.json file for an example.
export interface OpenLibraryWork {
  key: string;
  title: string;
  description?: string | { type: string; value: string };
}
