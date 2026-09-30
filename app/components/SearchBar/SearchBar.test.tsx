import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBar } from "~/components/SearchBar/SearchBar";

describe("SearchBar", () => {
  it("shows the query it is given", () => {
    render(
      <SearchBar
        query="The Blade Itself"
        onQueryChange={vi.fn()}
        onFilterChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("searchbox", { name: "Search for books" }),
    ).toHaveValue("The Blade Itself");
  });

  it("calls onQueryChange with the new value when the user types", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    render(
      <SearchBar
        query=""
        onQueryChange={onQueryChange}
        onFilterChange={vi.fn()}
      />,
    );

    await user.type(screen.getByRole("searchbox"), "T");

    expect(onQueryChange).toHaveBeenCalledTimes(1);
    expect(onQueryChange).toHaveBeenCalledWith("T");
  });
});
