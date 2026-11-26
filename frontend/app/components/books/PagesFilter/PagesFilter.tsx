import { type ComponentProps, useId, useState } from "react";
import { useSearchParams } from "react-router";

import { Input } from "~/components/ui/Input";
import { Slider } from "~/components/ui/Slider";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";

const PAGES_LIMIT = 2000;

interface PagesDraft {
  min: number | null;
  max: number | null;
  committed?: boolean;
}

function PagesFilter() {
  const [, setSearchParams] = useSearchParams();
  const { filters } = useBookSearchParams();

  // The filters can be rendered twice (sidebar on desktop, sheet on mobile),
  // so we need a unique id
  const labelId = useId();

  const [draft, setDraft] = useState<PagesDraft | null>(null);

  const urlMin = filters.pages?.min ?? 0;
  const urlMax = filters.pages?.max ?? PAGES_LIMIT;

  if (draft?.committed && draft.min === urlMin && draft.max === urlMax) {
    setDraft(null);
  }

  const min = draft ? draft.min : urlMin;
  const max = draft ? draft.max : urlMax;

  // An empty min means 0 and an empty max means no upper limit
  const currentMin = Math.min(Math.max(min ?? 0, 0), PAGES_LIMIT);
  const currentMax = Math.min(Math.max(max ?? PAGES_LIMIT, 0), PAGES_LIMIT);

  function commit(newMin: number, newMax: number) {
    const low = Math.min(newMin, newMax);
    const high = Math.max(newMin, newMax);
    setDraft({ min: low, max: high, committed: true });
    setSearchParams((searchParams) => {
      if (low > 0) {
        searchParams.set("minPages", String(low));
      } else {
        searchParams.delete("minPages");
      }
      if (high < PAGES_LIMIT) {
        searchParams.set("maxPages", String(high));
      } else {
        searchParams.delete("maxPages");
      }
      searchParams.delete("page");
      return searchParams;
    });
  }

  function commitInputs() {
    // Blurring an input that wasn't edited shouldn't add a history entry
    if (draft && !draft.committed) commit(currentMin, currentMax);
  }

  return (
    <fieldset className="flex flex-col gap-4 px-2 pt-2">
      <legend id={labelId} className="sr-only">
        Book length (pages)
      </legend>
      <Slider
        aria-labelledby={labelId}
        min={0}
        max={PAGES_LIMIT}
        value={[currentMin, currentMax]}
        onValueChange={(values) => {
          const [newMin, newMax] = values as number[];
          setDraft({ min: newMin, max: newMax });
        }}
        onValueCommitted={(values) => {
          const [newMin, newMax] = values as number[];
          commit(newMin, newMax);
        }}
      />
      {/* The div groups the two related numeric inputs for layout purposes. */}
      <div className="flex items-center justify-between gap-2">
        <PageInput
          aria-label="Minimum pages"
          value={min ?? ""}
          onChange={(event) =>
            setDraft({
              min: Number.isNaN(parseInt(event.target.value))
                ? null
                : parseInt(event.target.value),
              max,
            })
          }
          onCommit={commitInputs}
        />
        {/* The span is used for the decorative separator between the inputs. */}
        <span aria-hidden="true">-</span>
        <PageInput
          aria-label="Maximum pages"
          value={max ?? ""}
          onChange={(event) =>
            setDraft({
              min,
              max: Number.isNaN(parseInt(event.target.value))
                ? null
                : parseInt(event.target.value),
            })
          }
          onCommit={commitInputs}
        />
      </div>
    </fieldset>
  );
}

function PageInput({
  onCommit,
  ...props
}: ComponentProps<typeof Input> & { onCommit: () => void }) {
  return (
    <Input
      type="number"
      min={0}
      max={PAGES_LIMIT}
      className="w-24"
      onBlur={onCommit}
      onKeyDown={(event) => {
        if (event.key === "Enter") onCommit();
      }}
      {...props}
    />
  );
}

export { PagesFilter };
