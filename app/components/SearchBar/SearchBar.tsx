import { useState } from "react";
import styles from "./SearchBar.module.css";
import { FilterIcon } from "~/components/icons/FilterIcon";
import { FilterBooksSection } from "~/components/FilterBooksSection/FilterBooksSection";
import type { BookFilters } from "~/api/types";

interface SearchBarProps {
  query: string;
  filters?: BookFilters;
  onQueryChange: (newQuery: string) => void;
  onFilterChange: (filter: BookFilters) => void;
}

function SearchBar({
  query,
  filters,
  onQueryChange,
  onFilterChange,
}: SearchBarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersCount = filters ? Object.keys(filters).length : 0;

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
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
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
      {filtersOpen && <FilterBooksSection onFilterChange={onFilterChange} />}
    </>
  );
}

export { SearchBar };
