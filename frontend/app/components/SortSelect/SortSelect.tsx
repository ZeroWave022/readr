import { useSearchParams } from "react-router";
import { BOOK_SORTS, parseBookSort } from "~/api/bookSort";
import { useBookSearchParams } from "~/api/useBookSearchParams";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select";

const DEFAULT_SORT = "default";

function SortSelect() {
  const [, setSearchParams] = useSearchParams();
  const { sort } = useBookSearchParams();

  const items = [
    { value: DEFAULT_SORT, label: "Default order" },
    ...Object.entries(BOOK_SORTS).map(([key, { label }]) => ({
      value: key,
      label,
    })),
  ];

  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <span id="sort-label">Sort by</span>
      <Select
        items={items}
        value={sort ?? DEFAULT_SORT}
        onValueChange={(value) => {
          const newSort = parseBookSort(value);
          setSearchParams((searchParams) => {
            if (newSort) {
              searchParams.set("sort", newSort);
            } else {
              searchParams.delete("sort");
            }
            searchParams.delete("page");
            return searchParams;
          });
        }}
      >
        <SelectTrigger aria-labelledby="sort-label" className="bg-white w-52">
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
    </div>
  );
}

export { SortSelect };
