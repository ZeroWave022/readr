import { InfoIcon } from "lucide-react";
import { useSearchParams } from "react-router";

import { BOOK_SORTS, parseBookSort } from "~/api/bookSort";
import { Button } from "~/components/ui/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/Popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select";
import { toast } from "~/components/ui/Toast";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { MIN_RATINGS } from "~/lib/constants";
import { cn } from "~/lib/utils";

const DEFAULT_SORT = "relevance";

function SortSelect({ className }: { className?: string }) {
  const [, setSearchParams] = useSearchParams();
  const { sort, filters } = useBookSearchParams();

  const items = [
    { value: DEFAULT_SORT, label: "Relevance" },
    ...Object.entries(BOOK_SORTS).map(([key, { label }]) => ({
      value: key,
      label,
    })),
  ];

  return (
    <section
      className={cn(
        "flex items-center justify-start gap-2 mx-auto w-full max-w-300 px-10 pt-10",
        className,
      )}
    >
      <label htmlFor="sort-select">Sort by</label>
      <Select
        items={items}
        value={sort ?? DEFAULT_SORT}
        onValueChange={(value) => {
          const newSort = parseBookSort(value);
          // Only show books with MIN_RATINGS or more by default,
          // but if the user has already set another minRatings filter, don't overwrite it
          const setMinRatings =
            newSort === "rating_desc" && filters.minRatings === undefined;

          setSearchParams((searchParams) => {
            if (newSort) {
              searchParams.set("sort", newSort);
            } else {
              searchParams.delete("sort");
            }
            if (setMinRatings) {
              searchParams.set("minRatings", String(MIN_RATINGS));
            }
            searchParams.delete("page");
            return searchParams;
          });

          if (setMinRatings) {
            toast.add({
              description: `Showing books with ${MIN_RATINGS.toLocaleString("en")}+ ratings. You can change this anytime in the filters.`,
              type: "info",
              timeout: 10000,
            });
          }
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
      {/* Undefined sort is the default sorting (relevance) */}
      {sort === undefined && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="What does relevance mean?"
              />
            }
          >
            <InfoIcon aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent>
            <p>
              Relevance shows the books with the most ratings first. When we
              show books with similar titles to your search, the closest match
              comes first.
            </p>
          </PopoverContent>
        </Popover>
      )}
    </section>
  );
}

export { SortSelect };
