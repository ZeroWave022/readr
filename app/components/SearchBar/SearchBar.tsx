import { useEffect, useRef, useState } from "react";
import styles from "./SearchBar.module.css";
import { FilterIcon } from "~/components/icons/FilterIcon";
import { FilterBooksSection } from "~/components/FilterBooksSection/FilterBooksSection";
import { useSearchParams } from "react-router";
import { useDebounce } from "~/api/useDebounce";
import { useBookSearchParams } from "~/api/useBookSearchParams";

const SEARCH_DEBOUNCE_MS = 500;

function SearchBar() {
  const { rawQuery: query, filters } = useBookSearchParams();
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
      <section className={styles.searchBarContainer}>
        <input
          type="search"
          name="search"
          aria-label="Search for books"
          className={styles.searchBar}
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
          className={styles.filterButton}
          aria-label="Filter books"
        >
          <FilterIcon />
          {filtersCount > 0 && (
            <span aria-label={filtersDescription}>{filtersCount}</span>
          )}
        </button>
      </section>
      {filtersOpen && <FilterBooksSection />}
    </>
  );
}

export { SearchBar };
