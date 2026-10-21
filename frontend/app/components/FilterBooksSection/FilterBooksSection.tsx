import type { BookFilters } from "~/api/types";
import { languageCodes } from "~/api/languageCodes";
import { CircleQuestionMark } from "~/components/icons/CircleQuestionMark";
import { Input } from "~/components/ui/Input";
import { Label } from "~/components/ui/Label";
import { Button } from "~/components/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/Tooltip";
import { useSearchParams } from "react-router";
import { useBookSearchParams } from "~/api/useBookSearchParams";
import { useDebounce } from "~/api/useDebounce";
import { useEffect, useRef, useState } from "react";

const FILTER_INPUTS: {
  name: keyof BookFilters;
  placeholder: string;
  ariaLabel: string;
}[] = [
  {
    name: "author",
    placeholder: "Search book authors...",
    ariaLabel: "Search for book author",
  },
  {
    name: "subject",
    placeholder: "Search book subjects...",
    ariaLabel: "Search for book subject",
  },
  {
    name: "place",
    placeholder: "Search places... (e.g., New York, London)",
    ariaLabel: "Search for place",
  },
  {
    name: "person",
    placeholder: "Search for people...",
    ariaLabel: "Search for person",
  },
  {
    name: "publisher",
    placeholder: "Search for publishers...",
    ariaLabel: "Search for publisher",
  },
];

const FILTER_KEYS = [...FILTER_INPUTS.map((input) => input.name), "language"];

const LANGUAGE_ITEMS = [
  {
    value: "none",
    label: "Select a language",
  },
  ...languageCodes.map((lang) => ({
    value: lang.code,
    label: lang.name,
  })),
];

function FilterBooksSection() {
  const [, setSearchParams] = useSearchParams();
  const { filters: rawFilters } = useBookSearchParams();

  const [filters, setFilters] = useState(rawFilters);
  const newFiltersFromInputRef = useRef(false);

  const debouncedFilters = useDebounce(filters, 500);

  useEffect(() => {
    // If the filters are not changed using the input, e.g. browser navigation,
    // we want to use those filters immediately.
    if (!newFiltersFromInputRef.current) {
      setFilters(rawFilters);
      return;
    }

    setSearchParams((searchParams) => {
      Object.entries(debouncedFilters).forEach(([key, value]) => {
        if (value && value.length > 0) {
          searchParams.set(key, value);
        } else {
          searchParams.delete(key);
        }
      });
      return searchParams;
    });

    newFiltersFromInputRef.current = false;
  }, [debouncedFilters, rawFilters, setSearchParams]);

  const hasActiveFilters = Object.values(rawFilters).some(Boolean);

  const clearFilters = () => {
    // Cancel any filter change that are currently being typed but not yet debounced
    newFiltersFromInputRef.current = false;

    setSearchParams((searchParams) => {
      FILTER_KEYS.forEach((key) => searchParams.delete(key));

      // Reset the page to 1 when clearing filters. A missing "page" means page 1
      searchParams.delete("page");

      return searchParams;
    });
  };

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Filter Books</h2>
        <Button
          type="button"
          variant="link"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          className="text-foreground hover:text-foreground/85"
        >
          Reset
        </Button>
      </header>

      <ul className="flex flex-col gap-4">
        {FILTER_INPUTS.map((input) => (
          <li key={input.name} className="flex flex-col gap-2">
            <Label htmlFor={input.name}>
              {input.name.charAt(0).toUpperCase() + input.name.slice(1)}
            </Label>
            <Input
              id={input.name}
              type="text"
              name={input.name}
              aria-label={input.ariaLabel}
              placeholder={input.placeholder}
              value={filters[input.name] ?? ""}
              onChange={(e) => {
                newFiltersFromInputRef.current = true;
                setFilters({ ...filters, [input.name]: e.target.value });
              }}
            />
          </li>
        ))}

        <li className="flex flex-col gap-2">
          <span className="flex items-center gap-2">
            <Label htmlFor="language">Language</Label>
            <Tooltip>
              <TooltipTrigger
                render={<button type="button" aria-label="More information" />}
              >
                <CircleQuestionMark aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>
                Only show books that have an edition in the selected language
              </TooltipContent>
            </Tooltip>
          </span>

          <Select
            items={LANGUAGE_ITEMS}
            value={
              filters.language === "" ? "none" : (filters.language ?? "none")
            }
            onValueChange={(value) => {
              newFiltersFromInputRef.current = true;
              setFilters({
                ...filters,
                language: value === "none" ? undefined : (value ?? undefined),
              });
            }}
          >
            <SelectTrigger
              id="language"
              aria-label="Search for language"
              className="w-full"
            >
              <SelectValue placeholder="Select a language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGE_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </li>
      </ul>
    </section>
  );
}

export { FilterBooksSection };
