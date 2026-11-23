interface FilterOptionCountProps {
  // Give the option aria-describedby={id}, so screen readers read the count
  // after the option's name. The name itself stays the same
  id: string;
  count: number;
}

// The number of books a filter option gives, shown at the end of its row
function FilterOptionCount({ id, count }: FilterOptionCountProps) {
  const formatted = count.toLocaleString("en");

  // <data> holds the count as a machine-readable value next to the formatted
  // text. Screen readers get the whole text in one element, so it is read as
  // "1,234 books" and not "1,234books"
  return (
    <data
      id={id}
      value={count}
      className="shrink-0 text-sm text-muted-foreground tabular-nums"
    >
      {/* The span elements provide separate visual and screen-reader text for the count. */}
      <span aria-hidden="true">{formatted}</span>
      <span className="sr-only">
        {`${formatted} ${count === 1 ? "book" : "books"}`}
      </span>
    </data>
  );
}

export { FilterOptionCount };
