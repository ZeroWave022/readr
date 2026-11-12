import { useId, useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "~/components/ui/Button";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "~/components/ui/Field";
import { Input } from "~/components/ui/Input";
import { RadioGroup, RadioGroupItem } from "~/components/ui/RadioGroup";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";

const TOP_OPTIONS_COUNT = 5;

interface RadioFilterProps {
  legend: string;
  // The search param, which is also the filter name
  param: "language" | "bookFormat";
  options: string[];
  // Used in "Show all ..." and "Search ...", for example "languages"
  pluralName: string;
}

// A filter where one option (or "Any") can be chosen from a long list
function RadioFilter({ legend, param, options, pluralName }: RadioFilterProps) {
  const [, setSearchParams] = useSearchParams();
  const { filters } = useBookSearchParams();
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState("");

  // The filters can be rendered twice (sidebar on desktop, sheet on mobile),
  // so we need a unique id. Names can also have spaces, so we use the index
  const baseId = useId();

  const selected = filters[param];

  // Like in GenreFilter, the most common options keep their order, and a
  // selected option outside them is added first
  const topOptions = options.slice(0, TOP_OPTIONS_COUNT);
  const shownOptions = showAll
    ? options.filter((option) =>
        option.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : [
        ...(selected && !topOptions.includes(selected) ? [selected] : []),
        ...topOptions,
      ];

  function selectOption(value: string) {
    setSearchParams((searchParams) => {
      if (value === "any") {
        searchParams.delete(param);
      } else {
        searchParams.set(param, value);
      }
      searchParams.delete("page");
      return searchParams;
    });
  }

  return (
    <FieldSet>
      <FieldLegend variant="label" className="sr-only">
        {legend}
      </FieldLegend>

      {showAll && (
        <Input
          type="search"
          aria-label={`Search ${pluralName}`}
          placeholder={`Search ${pluralName}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      <RadioGroup
        value={selected ?? "any"}
        onValueChange={(value) => selectOption(String(value))}
        className="-m-1 p-1 gap-3 max-h-72 overflow-y-auto"
      >
        {["any", ...shownOptions].map((option, index) => (
          <Field key={option} orientation="horizontal">
            <RadioGroupItem value={option} id={`${baseId}-${index}`} />
            <FieldLabel htmlFor={`${baseId}-${index}`} className="font-normal">
              {option === "any" ? "Any" : option}
            </FieldLabel>
          </Field>
        ))}
      </RadioGroup>
      {showAll && shownOptions.length === 0 && (
        <p className="text-muted-foreground">No {pluralName} found.</p>
      )}

      {options.length > TOP_OPTIONS_COUNT && (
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
          {showAll
            ? `Show fewer ${pluralName}`
            : `Show all ${options.length} ${pluralName}`}
        </Button>
      )}
    </FieldSet>
  );
}

export { RadioFilter };
