import { useSearchParams } from "react-router";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select";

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

  return (
    <>
      <label htmlFor="min-ratings">Minimum ratings</label>
      <Select
        items={items}
        value={
          filters.minRatings === undefined ? "any" : String(filters.minRatings)
        }
        onValueChange={(value) => {
          setSearchParams((searchParams) => {
            if (value && value !== "any") {
              searchParams.set("minRatings", value);
            } else {
              searchParams.delete("minRatings");
            }
            searchParams.delete("page");
            return searchParams;
          });
        }}
      >
        <SelectTrigger id="min-ratings" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}

export { MinRatingsFilter };
