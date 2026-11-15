import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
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

vi.mock("~/hooks/useBookFilters", () => ({
  useBookFilters: () => ({ genres: GENRES }),
}));

// Shows the genres in the URL so tests can assert what was written to it.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return <p data-testid="genres">{searchParams.getAll("genres").join(",")}</p>;
}

const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => (
      <>
        <GenreFilter />
        <SearchParamProbe />
      </>
    ),
  },
]);

// The labels of the shown checkboxes, in order
function shownGenres() {
  return screen
    .getAllByText(/./, { selector: "label" })
    .map((label) => label.textContent);
}

describe("GenreFilter", () => {
  it("shows the 8 most common genres", () => {
    render(<Stub initialEntries={["/"]} />);

    expect(shownGenres()).toEqual(GENRES.slice(0, 8));
    expect(
      screen.getByRole("button", { name: "Show all 10 genres" }),
    ).toBeInTheDocument();
  });

  it("keeps the order of the genres when one is checked", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);

    await user.click(screen.getByRole("checkbox", { name: "Mystery" }));

    await waitFor(() =>
      expect(screen.getByTestId("genres")).toHaveTextContent("Mystery"),
    );
    expect(shownGenres()).toEqual(GENRES.slice(0, 8));
  });

  it("shows a selected genre that is not among the most common", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?genres=Poetry"]} />);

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
    render(<Stub initialEntries={[`/?${query}`]} />);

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
    render(<Stub initialEntries={[`/?${query}`]} />);

    await user.click(screen.getByRole("checkbox", { name: "Genre0" }));

    await waitFor(() =>
      expect(screen.getByTestId("genres")).toHaveTextContent(
        maxGenres.slice(1).join(","),
      ),
    );
  });

  it("searches all genres after clicking show all", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);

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
