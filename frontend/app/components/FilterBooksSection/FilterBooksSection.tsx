import type { BookFilters } from "~/api/types";
import { languageCodes } from "~/api/languageCodes";
import { CircleQuestionMark } from "~/components/icons/CircleQuestionMark";
import { Input } from "~/components/ui/Input";
import { Label } from "~/components/ui/Label";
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

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-bold">Filter Books</h2>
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
          <fieldset className="flex items-center gap-2">
            <Label htmlFor="language">Language</Label>
            <Tooltip>
              <TooltipTrigger
                render={<button type="button" aria-label="More information" />}
              >
                <CircleQuestionMark />
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  Only show books that have an edition in the selected language
                </p>
              </TooltipContent>
            </Tooltip>
          </fieldset>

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
