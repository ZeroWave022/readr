import { useEffect, useRef, useState } from "react";
import { FilterIcon } from "lucide-react";
import { SearchIcon } from "lucide-react";
import { BookFilters } from "~/components/books/BookFilters/BookFilters";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "~/components/ui/InputGroup";
import { Button } from "~/components/ui/Button";
import { Badge } from "~/components/ui/Badge";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerDescription,
  DrawerFooter,
} from "~/components/ui/Drawer";
import { toast } from "~/components/ui/Toast";
import { useSearchParams } from "react-router";
import { useDebounce } from "~/hooks/useDebounce";
import { FILTER_KEYS, useBookSearchParams } from "~/hooks/useBookSearchParams";
import { useIsMobile } from "~/hooks/useIsMobile";
import { MAX_QUERY_LENGTH } from "~/lib/constants";

const SEARCH_DEBOUNCE_MS = 500;

interface SearchBarProps {
  resultCount?: number;
}

function SearchBar({ resultCount }: SearchBarProps) {
  const { query, filters } = useBookSearchParams();
  const [, setSearchParams] = useSearchParams();

  const [inputField, setInputField] = useState(query);

  // This is a debounced version of the input field, which updates only every SEARCH_DEBOUNCE_MS milliseconds.
  // This is used to avoid making too many requests while the user is typing.
  const debouncedQuery = useDebounce(inputField, SEARCH_DEBOUNCE_MS);

  // This ref is used to determine if the query was changed by the user typing in the input field,
  // or by some other means (e.g. browser navigation).
  const newQueryFromInputRef = useRef(false);

  // Is the toast that says the query is too long currently open?
  // We don't want to stack multiple toasts on top of each other.
  const tooLongToastOpenRef = useRef(false);

  const isMobile = useIsMobile();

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

  // The count of filters currently applied, so we can show a badge on the filter button.
  const filtersCount = Object.values(filters).filter(
    (value) => value !== undefined,
  ).length;

  const clearFilters = () => {
    setSearchParams((searchParams) => {
      FILTER_KEYS.forEach((key) => searchParams.delete(key));

      // Reset the page to 1 when clearing filters.
      // A missing "page" search param means page 1
      searchParams.delete("page");

      return searchParams;
    });
  };

  const filtersDescription = `${filtersCount} ${filtersCount === 1 ? "filter" : "filters"} active`;

  return (
    <section className="flex items-center justify-center gap-4 mx-auto mt-10 w-full px-10">
      <h1 className="sr-only">Browse books</h1>
      <InputGroup className="h-10 max-w-150 bg-card">
        <InputGroupAddon align="inline-start">
          <SearchIcon />
        </InputGroupAddon>

        <InputGroupInput
          type="search"
          name="search"
          aria-label="Search for books"
          placeholder="Search by title or author..."
          value={inputField}
          onChange={(e) => {
            if (
              e.target.value.length > MAX_QUERY_LENGTH &&
              !tooLongToastOpenRef.current
            ) {
              tooLongToastOpenRef.current = true;
              toast.add({
                description: `Search can be at most ${MAX_QUERY_LENGTH} characters.`,
                type: "error",
                onClose: () => {
                  tooLongToastOpenRef.current = false;
                },
              });
            }
            newQueryFromInputRef.current = true;
            setInputField(e.target.value.slice(0, MAX_QUERY_LENGTH));
          }}
        />

        {resultCount !== undefined && (
          <InputGroupAddon align="inline-end" className="max-sm:hidden">
            <InputGroupText aria-live="polite">
              {resultCount} {resultCount === 1 ? "result" : "results"}
            </InputGroupText>
          </InputGroupAddon>
        )}
      </InputGroup>

      <Drawer
        showSwipeHandle={isMobile}
        swipeDirection={isMobile ? "down" : "right"}
      >
        <DrawerTrigger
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
        </DrawerTrigger>

        <DrawerContent>
          <DrawerHeader className="flex-row items-center justify-between">
            <DrawerTitle className="font-bold">Filter books</DrawerTitle>
            <Button
              type="button"
              variant="link"
              onClick={clearFilters}
              disabled={filtersCount === 0}
              className="text-foreground hover:text-foreground/85"
            >
              Reset
            </Button>
          </DrawerHeader>

          <section className="flex-1 overflow-y-auto p-4">
            <BookFilters />
          </section>

          <DrawerFooter>
            <DrawerDescription aria-live="polite">
              {filtersDescription}
            </DrawerDescription>
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              disabled={filtersCount === 0}
            >
              Reset filters
            </Button>
            <DrawerClose
              render={
                <Button type="button">
                  {resultCount !== undefined
                    ? `Show ${resultCount} ${resultCount === 1 ? "result" : "results"}`
                    : "Show results"}
                </Button>
              }
            />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </section>
  );
}

export { SearchBar };
