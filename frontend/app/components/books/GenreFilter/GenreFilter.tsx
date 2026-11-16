import { useId, useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "~/components/ui/Button";
import { Checkbox } from "~/components/ui/Checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "~/components/ui/Field";
import { Input } from "~/components/ui/Input";
import { toast } from "~/components/ui/Toast";
import { useBookFilters } from "~/hooks/useBookFilters";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { MAX_GENRES } from "~/lib/constants";

const TOP_GENRES_COUNT = 8;

function GenreFilter() {
  const [, setSearchParams] = useSearchParams();
  const { filters } = useBookSearchParams();
  const { genres } = useBookFilters();
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState("");

  // The filters can be rendered twice (sidebar on desktop, sheet on mobile),
  // so we need a unique id. Names can also have spaces, so we use the index
  const baseId = useId();

  const selected = filters.genres ?? [];

  const topGenres = genres.slice(0, TOP_GENRES_COUNT);

  // The most common genres keep their order, so checking one doesn't move the
  // list. Selected genres outside them are added first, so they can be
  // unchecked. "Show all" shows every genre that matches the search instead
  const shownGenres = showAll
    ? genres.filter((genre) =>
        genre.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : [...selected.filter((genre) => !topGenres.includes(genre)), ...topGenres];

  function toggleGenre(genre: string, checked: boolean) {
    if (checked && selected.length >= MAX_GENRES) {
      toast.add({
        description: `You can select up to ${MAX_GENRES} genres.`,
        type: "error",
      });
      return;
    }

    setSearchParams((searchParams) => {
      const newGenres = checked
        ? [...selected, genre]
        : selected.filter((selectedGenre) => selectedGenre !== genre);

      searchParams.delete("genres");
      newGenres.forEach((newGenre) => searchParams.append("genres", newGenre));
      searchParams.delete("page");
      return searchParams;
    });
  }

  return (
    <FieldSet>
      <FieldLegend variant="label" className="sr-only">
        Genres
      </FieldLegend>

      {showAll && (
        <Input
          type="search"
          aria-label="Search genres"
          placeholder="Search genres..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      <FieldGroup className="-m-1 p-1 gap-3 max-h-72 overflow-y-auto">
        {shownGenres.map((genre, index) => (
          <Field key={genre} orientation="horizontal">
            <Checkbox
              id={`${baseId}-${index}`}
              checked={selected.includes(genre)}
              onCheckedChange={(checked) => toggleGenre(genre, checked)}
            />
            <FieldLabel htmlFor={`${baseId}-${index}`} className="font-normal">
              {genre}
            </FieldLabel>
          </Field>
        ))}
      </FieldGroup>

      {showAll && shownGenres.length === 0 && (
        <p className="text-muted-foreground">No genres found.</p>
      )}

      <Button
        type="button"
        variant="link"
        className="self-start px-0 dark:text-blue-300 dark:hover:text-blue-400"
        aria-expanded={showAll}
        onClick={() => {
          setShowAll(!showAll);
          setSearch("");
        }}
      >
        {showAll ? "Show fewer genres" : `Show all ${genres.length} genres`}
      </Button>
    </FieldSet>
  );
}

export { GenreFilter };
