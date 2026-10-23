import { useEffect, useRef, useState } from "react";
import { FilterIcon } from "~/components/icons/FilterIcon";
import { FilterBooksSection } from "~/components/FilterBooksSection/FilterBooksSection";
import { useSearchParams } from "react-router";
import { useDebounce } from "~/api/useDebounce";
import { useBookSearchParams } from "~/api/useBookSearchParams";
import { SortSelect } from "~/components/SortSelect/SortSelect";

const SEARCH_DEBOUNCE_MS = 500;

function SearchBar() {
  const { query, filters } = useBookSearchParams();
  const [, setSearchParams] = useSearchParams();

  const [inputField, setInputField] = useState(query);
  const debouncedQuery = useDebounce(inputField, SEARCH_DEBOUNCE_MS);
  const newQueryFromInputRef = useRef(false);

  useEffect(() => {
    if (debouncedQuery !== inputField || debouncedQuery === query) {
      return;
    }

    // If the filters are not changed using the input, e.g. browser navigation,
    // we want to use those filters immediately.
    if (!newQueryFromInputRef.current) {
      setInputField(query);
      return;
    }

    setSearchParams((searchParams) => {
      if (debouncedQuery.length > 0) {
        searchParams.set("q", debouncedQuery);
      } else {
        searchParams.delete("q");
      }
      return searchParams;
    });
    newQueryFromInputRef.current = false;
  }, [debouncedQuery, inputField, query, setSearchParams]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersCount = Object.values(filters).filter(
    (value) => value !== undefined,
  ).length;

  const filtersDescription = `${filtersCount} ${filtersCount === 1 ? "filter" : "filters"} active`;

  return (
    <>
      <section className="flex items-center justify-center gap-4 mx-auto mt-20 w-full max-[600px]:mx-10 max-[600px]:mt-10 max-[600px]:w-[calc(100%-80px)]">
        <input
          type="search"
          name="search"
          aria-label="Search for books"
          className="bg-white h-12 w-125 px-4 rounded-md border text-base hover:border-primary"
          placeholder="Search books..."
          value={inputField}
          onChange={(e) => {
            newQueryFromInputRef.current = true;
            setInputField(e.target.value);
          }}
        />
        <button
          type="button"
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="bg-white relative h-12 px-4 cursor-pointer rounded-md border text-base hover:border-primary"
          aria-label="Filter books"
        >
          <FilterIcon />
          {filtersCount > 0 && (
            <span
              className="absolute bottom-0 right-0 flex items-center justify-center min-h-8 min-w-8 translate-x-1/2 translate-y-1/2 rounded-full bg-primary text-primary-foreground"
              aria-label={filtersDescription}
            >
              {filtersCount}
            </span>
          )}
        </button>
        <SortSelect />
      </section>
      {filtersOpen && <FilterBooksSection />}
    </>
  );
}

export { SearchBar };
