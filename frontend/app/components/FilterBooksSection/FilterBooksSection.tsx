import type { BookFilters } from "~/api/types";
import { languageCodes } from "~/api/languageCodes";
import { CircleQuestionMark } from "~/components/icons/CircleQuestionMark";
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
    <section className="flex flex-col items-center mb-8">
      <h2 className="my-4 text-2xl font-bold">Filter Books</h2>
      <ul className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
        {FILTER_INPUTS.map((input) => (
          <li key={input.name} className="flex flex-col gap-2">
            <label htmlFor={input.name} className="flex items-center gap-2">
              {input.name.charAt(0).toUpperCase() + input.name.slice(1)}
            </label>
            <input
              type="text"
              className="bg-white rounded-md border p-2 text-base h-full hover:border-primary"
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
          <label htmlFor="language" className="flex items-center gap-2">
            Language
            <span
              className="flex items-center"
              title="Only show books that have an edition in the selected language"
              role="tooltip"
            >
              <CircleQuestionMark />
            </span>
          </label>
          <select
            className="bg-white rounded-md border p-2 text-base h-full hover:border-primary"
            name="language"
            aria-label="Search for language"
            value={filters.language ?? ""}
            onChange={(e) => {
              newFiltersFromInputRef.current = true;
              setFilters({ ...filters, language: e.target.value });
            }}
          >
            <option value="">Select a language</option>
            {languageCodes.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </li>
      </ul>
    </section>
  );
}

export { FilterBooksSection };
