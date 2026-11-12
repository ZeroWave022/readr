import { Button } from "~/components/ui/Button";
import { useSearchParams } from "react-router";
import { FILTER_KEYS, useBookSearchParams } from "~/hooks/useBookSearchParams";
import { useBookFilters } from "~/hooks/useBookFilters";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "~/components/ui/Combobox";
import { MinRatingsFilter } from "~/components/books/MinRatingsFilter/MinRatingsFilter";
import { PagesFilter } from "~/components/books/PagesFilter/PagesFilter";
import { toast } from "~/components/ui/Toast";
import { MAX_GENRES } from "~/lib/constants";

function BookFilters() {
  const [, setSearchParams] = useSearchParams();
  const { filters } = useBookSearchParams();
  const { genres, languages, bookFormats } = useBookFilters();
  const genresAnchor = useComboboxAnchor();

  const hasActiveFilters = Object.values(filters).some(Boolean);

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
    <section className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 id="filter-books-heading" className="text-lg font-bold">
          Filter Books
        </h2>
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
        <li className="flex flex-col gap-2">
          <label htmlFor="genres" className="flex items-center gap-2">
            Genres
          </label>
          <Combobox
            multiple
            items={genres}
            value={filters.genres ?? []}
            onValueChange={(selected) => {
              if (selected.length > MAX_GENRES) {
                toast.add({
                  description: `You can select up to ${MAX_GENRES} genres.`,
                  type: "error",
                });
                return;
              }
              setSearchParams((searchParams) => {
                searchParams.delete("genres");
                selected.forEach((genre) =>
                  searchParams.append("genres", genre),
                );
                searchParams.delete("page");
                return searchParams;
              });
            }}
          >
            <ComboboxChips ref={genresAnchor}>
              <ComboboxValue>
                {(filters.genres ?? []).map((genre) => (
                  <ComboboxChip key={genre}>{genre}</ComboboxChip>
                ))}
              </ComboboxValue>
              <ComboboxChipsInput
                id="genres"
                placeholder={
                  filters.genres?.length ? undefined : "Search genres..."
                }
              />
            </ComboboxChips>
            <ComboboxContent anchor={genresAnchor}>
              <ComboboxEmpty>No genres found.</ComboboxEmpty>
              <ComboboxList>
                {(genre: string) => (
                  <ComboboxItem key={genre} value={genre}>
                    {genre}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </li>
        <li className="flex flex-col gap-2">
          <label htmlFor="language" className="flex items-center gap-2">
            Language
          </label>
          <Combobox
            items={languages}
            value={filters.language ?? null}
            onValueChange={(language: string | null) => {
              setSearchParams((searchParams) => {
                if (language) {
                  searchParams.set("language", language);
                } else {
                  searchParams.delete("language");
                }
                searchParams.delete("page");
                return searchParams;
              });
            }}
          >
            <ComboboxInput
              id="language"
              placeholder="Search languages..."
              showClear
            />
            <ComboboxContent>
              <ComboboxEmpty>No languages found.</ComboboxEmpty>
              <ComboboxList>
                {(language: string) => (
                  <ComboboxItem key={language} value={language}>
                    {language}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </li>
        <li className="flex flex-col gap-2">
          <label htmlFor="bookFormat" className="flex items-center gap-2">
            Book format
          </label>
          <Combobox
            items={bookFormats}
            value={filters.bookFormat ?? null}
            onValueChange={(bookFormat: string | null) => {
              setSearchParams((searchParams) => {
                if (bookFormat) {
                  searchParams.set("bookFormat", bookFormat);
                } else {
                  searchParams.delete("bookFormat");
                }
                searchParams.delete("page");
                return searchParams;
              });
            }}
          >
            <ComboboxInput
              id="bookFormat"
              placeholder="Search book formats..."
              showClear
            />
            <ComboboxContent>
              <ComboboxEmpty>No book formats found.</ComboboxEmpty>
              <ComboboxList>
                {(bookFormat: string) => (
                  <ComboboxItem key={bookFormat} value={bookFormat}>
                    {bookFormat}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </li>
        <li className="flex flex-col gap-2">
          <MinRatingsFilter />
        </li>
        <li>
          <PagesFilter />
        </li>
      </ul>
    </section>
  );
}

export { BookFilters };
