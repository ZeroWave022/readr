import { useSearchParams } from "react-router";
import { BOOK_SORTS, parseBookSort } from "~/api/bookSort";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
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
    <section className="flex items-center justify-start gap-2 mx-auto max-w-300 px-10 pt-10">
      <label htmlFor="sort-select">Sort by</label>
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
        <SelectTrigger id="sort-select" className="bg-white w-52">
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
    </section>
  );
}

export { SortSelect };
