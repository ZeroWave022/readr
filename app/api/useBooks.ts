import { useQuery } from "@tanstack/react-query";
import { searchBooks, toBook } from "./openLibrary";
import type { BookSearchParams, OpenLibrarySearchResponse } from "./types";

function parseBooks(data: OpenLibrarySearchResponse) {
  return {
    numFound: data.numFound,
    books: data.docs.map(toBook),
  };
}

function useBooks(params: BookSearchParams) {
  return useQuery({
    queryKey: ["books", params],
    queryFn: () => searchBooks(params),
    select: parseBooks,
  });
}

export { useBooks };
