import { Pagination } from "~/components/Pagination/Pagination";
import { SEARCH_LIMIT } from "~/api/openLibrary";
import { useBooks } from "~/api/useBooks";
import { SearchBar } from "~/components/SearchBar/SearchBar";
import { BookCard } from "~/components/BookCard/BookCard";
import { useBookSearchParams } from "~/api/useBookSearchParams";
import { useQuery } from "@apollo/client/react";
import { gql } from "@apollo/client";

export function meta() {
  return [
    { title: "Readr" },
    { name: "description", content: "Welcome to Readr!" },
  ];
}

export default function HomePage() {
  const { query, page, filters } = useBookSearchParams();

  // Simple GraphQL demo.
  // Remove when using our own backend instead of OpenLibrary.
  const { data: exampleBooks } = useQuery(gql`
    query FetchBooks {
      searchBooks(title: "harry", limit: 3) {
        totalCount
        books {
          id
          title
          author
        }
      }
    }
  `);

  console.log("Fetched example books from GraphQL:", exampleBooks);

  const { data, isPending, isError, error } = useBooks({
    query,
    page,
    filters,
  });

  if (isPending) {
    return (
      <main>
        <SearchBar />
        <p
          role="status"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          Loading books...
        </p>
      </main>
    );
  }

  if (isError) {
    return (
      <main>
        <SearchBar />
        <p
          role="status"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          Error: {error.message}
        </p>
      </main>
    );
  }

  if (data.books.length === 0) {
    return (
      <main>
        <SearchBar />
        <p
          role="status"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          No books found for this search
        </p>
      </main>
    );
  }

  return (
    <main>
      <SearchBar />
      <ul className="grid grid-cols-4 justify-center gap-4 mx-auto px-10 py-10 max-w-300  max-[1200px]:grid-cols-3 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1">
        {data.books.map((book) => (
          <li key={book.id}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>
      <Pagination totalPages={Math.ceil(data.numFound / SEARCH_LIMIT)} />
    </main>
  );
}
