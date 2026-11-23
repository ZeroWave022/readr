import { useId, type ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/Accordion";
import { Badge } from "~/components/ui/Badge";
import { useSearchParams } from "react-router";
import type { FilterOption } from "~/api/types";
import { FILTER_KEYS, useBookSearchParams } from "~/hooks/useBookSearchParams";
import { useBookFacets } from "~/hooks/useBookFacets";
import { MinRatingsFilter } from "~/components/books/MinRatingsFilter/MinRatingsFilter";
import { PagesFilter } from "~/components/books/PagesFilter/PagesFilter";
import { GenreFilter } from "~/components/books/GenreFilter/GenreFilter";
import { RadioFilter } from "~/components/books/RadioFilter/RadioFilter";
import { Button } from "~/components/ui/Button";

interface FilterSectionProps {
  value: string;
  title: string;
  activeCount: number;
  children: ReactNode;
}

// One filter in the Accordion. The badge shows how many of its options are selected
function FilterSection({
  value,
  title,
  activeCount,
  children,
}: FilterSectionProps) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger className="items-center">
        {/* The <span> elements group the inline title and badge while providing separate visual and screen-reader text. */}
        <span className="flex items-center gap-2">
          {/* The space keeps screen readers from reading "Genres2 selected" */}
          {title}{" "}
          {activeCount > 0 && (
            <Badge>
              <span aria-hidden="true">{activeCount}</span>
              <span className="sr-only">{`${activeCount} selected`}</span>
            </Badge>
          )}
        </span>
      </AccordionTrigger>
      <AccordionContent className="flex flex-col gap-2 px-1">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

function BookFilters() {
  const [, setSearchParams] = useSearchParams();
  const { query, filters, activeFiltersCount } = useBookSearchParams();

  // Only the options that give results for the current search are shown
  const facets = useBookFacets({ query, filters });

  // The filters can be rendered twice (sidebar on desktop, sheet on mobile),
  // so we need a unique id
  const headingId = useId();

  const genresCount = filters.genres?.length ?? 0;

  // A filter without any options for the search is hidden, unless it is in
  // use, so it can still be cleared. Nothing is hidden before the first
  // options arrive
  function hasOptions(options: FilterOption[], activeCount: number) {
    return !facets.loaded || options.length > 0 || activeCount > 0;
  }

  // Genres start open, and so do the other filters that are in use
  const initSections = [
    "genres",
    ...(filters.language ? ["language"] : []),
    ...(filters.bookFormat ? ["bookFormat"] : []),
    ...(filters.minRatings === undefined ? [] : ["minRatings"]),
    ...(filters.pages ? ["pages"] : []),
  ];

  const clearFilters = () => {
    setSearchParams((searchParams) => {
      FILTER_KEYS.forEach((key) => searchParams.delete(key));

      // Reset the page to 1 when clearing filters.
      // A missing "page" search param means page 1
      searchParams.delete("page");

      return searchParams;
    });
  };

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 id={headingId} className="text-lg font-bold">
          Filter Books
        </h2>
        <Button
          type="button"
          variant="link"
          onClick={clearFilters}
          disabled={activeFiltersCount === 0}
          className="text-foreground hover:text-foreground/85"
        >
          Reset
        </Button>
      </header>

      <Accordion multiple defaultValue={initSections}>
        {hasOptions(facets.genres, genresCount) && (
          <FilterSection
            value="genres"
            title="Genres"
            activeCount={genresCount}
          >
            <GenreFilter options={facets.genres} />
          </FilterSection>
        )}
        {hasOptions(facets.languages, filters.language ? 1 : 0) && (
          <FilterSection
            value="language"
            title="Language"
            activeCount={filters.language ? 1 : 0}
          >
            <RadioFilter
              legend="Language"
              param="language"
              options={facets.languages}
              pluralName="languages"
            />
          </FilterSection>
        )}
        {hasOptions(facets.bookFormats, filters.bookFormat ? 1 : 0) && (
          <FilterSection
            value="bookFormat"
            title="Book format"
            activeCount={filters.bookFormat ? 1 : 0}
          >
            <RadioFilter
              legend="Book format"
              param="bookFormat"
              options={facets.bookFormats}
              pluralName="book formats"
            />
          </FilterSection>
        )}
        <FilterSection
          value="minRatings"
          title="Minimum ratings"
          activeCount={filters.minRatings === undefined ? 0 : 1}
        >
          <MinRatingsFilter />
        </FilterSection>
        <FilterSection
          value="pages"
          title="Book length (pages)"
          activeCount={filters.pages ? 1 : 0}
        >
          <PagesFilter />
        </FilterSection>
      </Accordion>
    </section>
  );
}

export { BookFilters };
