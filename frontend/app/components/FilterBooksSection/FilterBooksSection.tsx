import { useSearchParams } from "react-router";
import { useBookSearchParams } from "~/api/useBookSearchParams";
import { useGenres } from "~/api/useGenres";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "~/components/ui/Combobox";

function FilterBooksSection() {
  const [, setSearchParams] = useSearchParams();
  const { filters } = useBookSearchParams();
  const { genres } = useGenres();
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
      </ul>
    </section>
  );
}

export { FilterBooksSection };
