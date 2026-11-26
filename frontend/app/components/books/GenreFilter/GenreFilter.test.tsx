import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
import { describe, expect, it, vi } from "vitest";

import type { FilterOption } from "~/api/types";
import { GenreFilter } from "~/components/books/GenreFilter/GenreFilter";
import { toast } from "~/components/ui/Toast";
import { MAX_GENRES } from "~/lib/constants";

// Sorted by book count, like the API returns them
const GENRES = [
  "Fiction",
  "Fantasy",
  "Romance",
  "Young Adult",
  "Classics",
  "Mystery",
  "Nonfiction",
  "Historical",
  "Science Fiction",
  "Poetry",
];

// Fiction gives 100 books, Fantasy 90, and so on
const OPTIONS = GENRES.map((value, index) => ({
  value,
  count: 100 - index * 10,
}));

// Shows the genres in the URL so tests can assert what was written to it.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return <p data-testid="genres">{searchParams.getAll("genres").join(",")}</p>;
}

function renderFilter(url: string, options: FilterOption[] = OPTIONS) {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <>
          <GenreFilter options={options} />
          <SearchParamProbe />
        </>
      ),
    },
  ]);
  render(<Stub initialEntries={[url]} />);
}

// The labels of the shown checkboxes, in order
function shownGenres() {
  return screen
    .getAllByText(/./, { selector: "label" })
    .map((label) => label.textContent);
}

describe("GenreFilter", () => {
  it("shows the 8 most common genres", () => {
    renderFilter("/");

    expect(shownGenres()).toEqual(GENRES.slice(0, 8));
    expect(
      screen.getByRole("button", { name: "Show all 10 genres" }),
    ).toBeInTheDocument();
  });

  it("keeps the order of the genres when one is checked", async () => {
    const user = userEvent.setup();
    renderFilter("/");

    await user.click(screen.getByRole("checkbox", { name: "Mystery" }));

    await waitFor(() =>
      expect(screen.getByTestId("genres")).toHaveTextContent("Mystery"),
    );
    expect(shownGenres()).toEqual(GENRES.slice(0, 8));
  });

  it("shows a selected genre that is not among the most common", async () => {
    const user = userEvent.setup();
    renderFilter("/?genres=Poetry");

    const poetry = screen.getByRole("checkbox", { name: "Poetry" });
    expect(poetry).toBeChecked();

    await user.click(poetry);

    await waitFor(() =>
      expect(screen.getByTestId("genres")).toBeEmptyDOMElement(),
    );
  });

  it("shows an error and keeps the genres when selecting too many", async () => {
    const addToast = vi.spyOn(toast, "add");
    const user = userEvent.setup();
    const maxGenres = Array.from({ length: MAX_GENRES }, (_, i) => `Genre${i}`);
    const query = maxGenres.map((genre) => `genres=${genre}`).join("&");
    renderFilter(`/?${query}`);

    await user.click(screen.getByRole("checkbox", { name: "Fiction" }));

    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: "error" }),
    );
    expect(screen.getByTestId("genres")).toHaveTextContent(maxGenres.join(","));
  });

  it("can uncheck a genre when the maximum is selected", async () => {
    const user = userEvent.setup();
    const maxGenres = Array.from({ length: MAX_GENRES }, (_, i) => `Genre${i}`);
    const query = maxGenres.map((genre) => `genres=${genre}`).join("&");
    renderFilter(`/?${query}`);

    await user.click(screen.getByRole("checkbox", { name: "Genre0" }));

    await waitFor(() =>
      expect(screen.getByTestId("genres")).toHaveTextContent(
        maxGenres.slice(1).join(","),
      ),
    );
  });

  it("shows the number of books for each genre", () => {
    renderFilter("/");

    expect(
      screen.getByRole("checkbox", { name: "Fiction" }),
    ).toHaveAccessibleDescription("100 books");
    expect(
      screen.getByRole("checkbox", { name: "Historical" }),
    ).toHaveAccessibleDescription("30 books");
  });

  it("shows a selected genre without books for the search with 0 books", async () => {
    const user = userEvent.setup();
    renderFilter("/?genres=Horror");

    const horror = screen.getByRole("checkbox", { name: "Horror" });
    expect(horror).toBeChecked();
    expect(horror).toHaveAccessibleDescription("0 books");

    // It is also shown among all genres, so it can be unchecked from there
    await user.click(
      screen.getByRole("button", { name: "Show all 10 genres" }),
    );
    expect(shownGenres()).toEqual(["Horror", ...GENRES]);
  });

  it("has no show all button when all genres fit", () => {
    renderFilter("/", OPTIONS.slice(0, 3));

    expect(shownGenres()).toEqual(GENRES.slice(0, 3));
    expect(
      screen.queryByRole("button", { name: /Show all/ }),
    ).not.toBeInTheDocument();
  });

  it("searches all genres after clicking show all", async () => {
    const user = userEvent.setup();
    renderFilter("/");

    await user.click(
      screen.getByRole("button", { name: "Show all 10 genres" }),
    );
    await user.type(
      screen.getByRole("searchbox", { name: "Search genres" }),
      "fic",
    );

    expect(shownGenres()).toEqual(["Fiction", "Nonfiction", "Science Fiction"]);

    await user.type(
      screen.getByRole("searchbox", { name: "Search genres" }),
      "zzz",
    );

    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.getByText("No genres found.")).toBeInTheDocument();
  });
});
