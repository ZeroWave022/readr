import { buildBookFilter } from "~/schema/books/bookFilter";
import {
  allBookFormats,
  allGenres,
  allLanguages,
  countColumn,
  countGenres,
} from "~/schema/books/facets";

import type { BookFacetsResolvers } from "./../../types.generated";

// Each list is counted without its own filter, so the user can still switch to
// another option. When nothing else is filtered, the cached counts for all
// books are used instead
export const BookFacets: BookFacetsResolvers = {
  genres: (args) => {
    const filter = buildBookFilter(args, { ignore: "genres" });
    return filter ? countGenres(filter) : allGenres();
  },
  languages: (args) => {
    const filter = buildBookFilter(args, { ignore: "language" });
    return filter ? countColumn("language", filter) : allLanguages();
  },
  bookFormats: (args) => {
    const filter = buildBookFilter(args, { ignore: "bookFormat" });
    return filter ? countColumn("bookFormat", filter) : allBookFormats();
  },
};
