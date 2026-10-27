import { useEffect, useRef, useState } from "react";
import { FilterIcon } from "lucide-react";
import { SearchIcon } from "lucide-react";
import { FilterBooksSection } from "~/components/FilterBooksSection/FilterBooksSection";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "~/components/ui/InputGroup";
import { Button } from "~/components/ui/Button";
import { Badge } from "~/components/ui/Badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/Popover";
import { useSearchParams } from "react-router";
import { useDebounce } from "~/api/useDebounce";
import { useBookSearchParams } from "~/api/useBookSearchParams";
import { SortSelect } from "~/components/SortSelect/SortSelect";

const SEARCH_DEBOUNCE_MS = 500;

interface SearchBarProps {
  resultCount?: number;
}

function SearchBar({ resultCount }: SearchBarProps) {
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
      // A new search starts on page 1
      searchParams.delete("page");

      return searchParams;
    });
    newQueryFromInputRef.current = false;
  }, [debouncedQuery, inputField, query, setSearchParams]);

  const filtersCount = Object.values(filters).filter(
    (value) => value !== undefined,
  ).length;

  const filtersDescription = `${filtersCount} ${filtersCount === 1 ? "filter" : "filters"} active`;

  return (
    <section className="flex items-center justify-center gap-4 mx-auto mt-20 w-full max-[1000px]:mx-10 max-[600px]:mt-10 max-[1000px]:w-[calc(100%-80px)]">
      <InputGroup className="h-10 max-w-150 bg-card">
        <InputGroupAddon align="inline-start">
          <SearchIcon />
        </InputGroupAddon>

        <InputGroupInput
          type="search"
          name="search"
          aria-label="Search for books"
          placeholder="Search books..."
          value={inputField}
          onChange={(e) => {
            newQueryFromInputRef.current = true;
            setInputField(e.target.value);
          }}
        />

        {resultCount !== undefined && (
          <InputGroupAddon align="inline-end">
            <InputGroupText aria-live="polite">
              {resultCount} {resultCount === 1 ? "result" : "results"}
            </InputGroupText>
          </InputGroupAddon>
        )}
      </InputGroup>

      <Popover>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="icon-xl"
              className="relative bg-card"
              aria-label="Filter books"
            />
          }
        >
          <FilterIcon />
          {filtersCount > 0 && (
            <Badge
              className="absolute -right-2 -bottom-2 rounded-full"
              aria-label={filtersDescription}
            >
              {filtersCount}
            </Badge>
          )}
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80">
          <FilterBooksSection />
        </PopoverContent>
      </Popover>
      <SortSelect />
    </section>
  );
}

export { SearchBar };
