import { useState } from "react";
import styles from "./FilterBooksSection.module.css";
import type { BookFilters } from "../../api/types";
import { languageCodes } from "../../api/languageCodes";
import { CircleQuestionMark } from "../icons/CircleQuestionMark";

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

function FilterBooksSection({
  onFilterChange,
}: {
  onFilterChange?: (filter: BookFilters) => void;
}) {
  const rawFilters = sessionStorage.getItem("filters");
  const initFilters = JSON.parse(rawFilters ?? "{}") as BookFilters;

  const [filters, setFilters] = useState<BookFilters>(initFilters);

  function handleFilterChange(field: keyof BookFilters, value: string) {
    const newFilters = { ...filters, [field]: value };

    if (value === "") {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- It is safe to remove the property from the BookFilter object.
      delete newFilters[field];
    }

    setFilters(newFilters);
    sessionStorage.setItem("filters", JSON.stringify(newFilters));
    onFilterChange?.(newFilters);
  }

  return (
    <section className={styles.filterBooksSection}>
      <h2>Filter Books</h2>
      <ul className={styles.filterInputsList}>
        {FILTER_INPUTS.map((input) => (
          <li key={input.name} className={styles.filterInputContainer}>
            <label htmlFor={input.name} className={styles.filterLabel}>
              {input.name.charAt(0).toUpperCase() + input.name.slice(1)}
            </label>
            <input
              type="text"
              className={styles.filterInput}
              name={input.name}
              aria-label={input.ariaLabel}
              placeholder={input.placeholder}
              value={filters[input.name] ?? ""}
              onChange={(e) => handleFilterChange(input.name, e.target.value)}
            />
          </li>
        ))}
        <li className={styles.filterInputContainer}>
          <label htmlFor="language" className={styles.filterLabel}>
            Language
            <span
              title="Only show books that have an edition in the selected language"
              role="tooltip"
            >
              <CircleQuestionMark />
            </span>
          </label>
          <select
            className={styles.filterInput}
            name="language"
            aria-label="Search for language"
            value={filters.language ?? ""}
            onChange={(e) => handleFilterChange("language", e.target.value)}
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
