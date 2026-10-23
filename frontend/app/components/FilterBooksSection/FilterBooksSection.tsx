import { useSearchParams } from "react-router";
import { useBookSearchParams } from "~/api/useBookSearchParams";
import { useBookFilters } from "~/api/useBookFilters";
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
import { PagesFilter } from "~/components/PagesFilter/PagesFilter";

function FilterBooksSection() {
  const [, setSearchParams] = useSearchParams();
  const { filters } = useBookSearchParams();
  const { genres, languages, bookFormats } = useBookFilters();
  const genresAnchor = useComboboxAnchor();

  return (
    <section className="flex flex-col items-center mb-8">
      <h2 className="my-4 text-2xl font-bold">Filter Books</h2>
      <ul className="grid w-full max-w-3xl grid-cols-2 gap-4 px-4 max-[900px]:grid-cols-1">
        <li className="flex flex-col gap-2">
          <label htmlFor="genres" className="flex items-center gap-2">
            Genres
          </label>
          <Combobox
            multiple
            items={genres}
            value={filters.genres ?? []}
            onValueChange={(selected) => {
              setSearchParams((searchParams) => {
                searchParams.delete("genre");
                selected.forEach((genre) =>
                  searchParams.append("genre", genre),
                );
                searchParams.delete("page");
                return searchParams;
              });
            }}
          >
            <ComboboxChips ref={genresAnchor} className="bg-white">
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
              className="bg-white"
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
              className="bg-white"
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
        <li>
          <PagesFilter />
        </li>
      </ul>
    </section>
  );
}

export { FilterBooksSection };
