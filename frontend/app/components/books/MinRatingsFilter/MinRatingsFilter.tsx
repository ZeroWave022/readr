import { useId } from "react";
import { useSearchParams } from "react-router";

import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "~/components/ui/Field";
import { RadioGroup, RadioGroupItem } from "~/components/ui/RadioGroup";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";

const items = [
  { value: "any", label: "Any" },
  ...[100, 1000, 10000, 100000].map((count) => ({
    value: String(count),
    label: `${count.toLocaleString("en")}+ ratings`,
  })),
];

function MinRatingsFilter() {
  const [, setSearchParams] = useSearchParams();
  const { filters } = useBookSearchParams();

  // The filters can be rendered twice (sidebar on desktop, sheet on mobile),
  // so we need a unique id
  const baseId = useId();

  return (
    <FieldSet>
      <FieldLegend variant="label" className="sr-only">
        Minimum ratings
      </FieldLegend>
      <RadioGroup
        value={
          filters.minRatings === undefined ? "any" : String(filters.minRatings)
        }
        onValueChange={(value) => {
          setSearchParams((searchParams) => {
            if (value !== "any") {
              searchParams.set("minRatings", String(value));
            } else {
              searchParams.delete("minRatings");
            }
            searchParams.delete("page");
            return searchParams;
          });
        }}
        className="gap-3"
      >
        {items.map((item) => (
          <Field key={item.value} orientation="horizontal">
            <RadioGroupItem value={item.value} id={`${baseId}-${item.value}`} />
            <FieldLabel
              htmlFor={`${baseId}-${item.value}`}
              className="font-normal"
            >
              {item.label}
            </FieldLabel>
          </Field>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}

export { MinRatingsFilter };
