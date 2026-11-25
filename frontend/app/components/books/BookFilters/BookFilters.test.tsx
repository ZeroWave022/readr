import { render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { Link, createRoutesStub, useSearchParams } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BookFilters } from "~/components/books/BookFilters/BookFilters";

// Turns names into options with 10, 9, 8... books, most books first
const toOptions = (values: string[]) =>
  values.map((value, index) => ({ value, count: 10 - index }));

const defaultFacets = {
  genres: toOptions(["Fantasy", "Romance", "Science Fiction"]),
  languages: toOptions(["English", "French", "Spanish"]),
  bookFormats: toOptions(["Paperback", "Hardcover"]),
  loaded: true,
  loading: false,
  error: undefined,
};

const useBookFacets = vi.hoisted(() => vi.fn());
vi.mock("~/hooks/useBookFacets", () => ({ useBookFacets }));

beforeEach(() => {
  useBookFacets.mockReturnValue(defaultFacets);
});

// Shows the current filter params so tests can assert what was written to the URL.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return (
    <>
      <p data-testid="genres">{searchParams.getAll("genres").join(",")}</p>
      <p data-testid="language">{searchParams.get("language")}</p>
      <p data-testid="minRatings">{searchParams.get("minRatings")}</p>
      <p data-testid="pages">
        {searchParams.get("minPages")}-{searchParams.get("maxPages")}
      </p>
    </>
  );
}

const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => (
      <>
        <BookFilters />
        <SearchParamProbe />
        <Link to="/?minPages=250">Go to 250+ pages</Link>
      </>
    ),
  },
]);

// Each filter is in an accordion section that has to be opened first,
// unless the filter is already in use.
async function openSection(user: UserEvent, name: string) {
  await user.click(screen.getByRole("button", { name }));
}

describe("FilterBooksSection", () => {
  it("shows how many options of each filter are selected", () => {
    render(
      <Stub
        initialEntries={["/?genres=Fantasy&genres=Romance&language=French"]}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Genres 2 selected" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Language 1 selected" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Book format" }),
    ).toBeInTheDocument();
  });

  it("opens the genres and the filters that are in use", () => {
    render(<Stub initialEntries={["/?language=French"]} />);

    expect(screen.getByRole("button", { name: "Genres" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(
      screen.getByRole("button", { name: "Language 1 selected" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Book format" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("asks for the options of the current search and filters", () => {
    render(
      <Stub initialEntries={["/?q=dune&language=French&minRatings=100"]} />,
    );

    expect(useBookFacets).toHaveBeenLastCalledWith({
      query: "dune",
      // The other filters are undefined, which the comparison ignores
      filters: { language: "French", minRatings: 100 },
    });
  });

  it("hides a filter that has no options for the search", () => {
    useBookFacets.mockReturnValue({ ...defaultFacets, bookFormats: [] });
    render(<Stub initialEntries={["/?q=dune"]} />);

    expect(screen.getByRole("button", { name: "Genres" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Book format" }),
    ).not.toBeInTheDocument();
  });

  it("keeps a filter without options when it is in use", () => {
    useBookFacets.mockReturnValue({ ...defaultFacets, languages: [] });
    render(<Stub initialEntries={["/?q=dune&language=French"]} />);

    // The selected language is shown with 0 books, so it can be changed
    expect(screen.getByRole("radio", { name: "French" })).toBeChecked();
    expect(
      screen.getByRole("radio", { name: "French" }),
    ).toHaveAccessibleDescription("0 books");
  });

  it("hides no filters before the first options have loaded", () => {
    useBookFacets.mockReturnValue({
      ...defaultFacets,
      genres: [],
      languages: [],
      bookFormats: [],
      loaded: false,
      loading: true,
    });
    render(<Stub initialEntries={["/"]} />);

    expect(screen.getByRole("button", { name: "Genres" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Language" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Book format" }),
    ).toBeInTheDocument();
  });

  it("sets the minimum number of ratings in the URL", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);

    await openSection(user, "Minimum ratings");
    await user.click(screen.getByRole("radio", { name: "1,000+ ratings" }));

    await waitFor(() =>
      expect(screen.getByTestId("minRatings")).toHaveTextContent("1000"),
    );
  });

  it("removes the minimum number of ratings when choosing any", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?minRatings=1000"]} />);

    await user.click(screen.getByRole("radio", { name: "Any" }));

    await waitFor(() =>
      expect(screen.getByTestId("minRatings")).toBeEmptyDOMElement(),
    );
  });

  it("removes all filters on reset", async () => {
    const user = userEvent.setup();
    render(
      <Stub
        initialEntries={["/?genres=Fantasy&language=French&minRatings=1000"]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Reset" }));

    await waitFor(() => {
      expect(screen.getByTestId("genres")).toBeEmptyDOMElement();
      expect(screen.getByTestId("language")).toBeEmptyDOMElement();
      expect(screen.getByTestId("minRatings")).toBeEmptyDOMElement();
    });
  });

  it("shows the page range from the URL", () => {
    render(<Stub initialEntries={["/?minPages=100&maxPages=500"]} />);

    expect(screen.getByLabelText("Minimum pages")).toHaveValue(100);
    expect(screen.getByLabelText("Maximum pages")).toHaveValue(500);
  });

  it("defaults the page range to 0 and the slider end", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);
    await openSection(user, "Book length (pages)");

    expect(screen.getByLabelText("Minimum pages")).toHaveValue(0);
    expect(screen.getByLabelText("Maximum pages")).toHaveValue(2000);
  });

  it("writes a typed max to the URL on Enter", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);
    await openSection(user, "Book length (pages)");

    const maxInput = screen.getByLabelText("Maximum pages");
    await user.clear(maxInput);
    await user.type(maxInput, "300{Enter}");

    await waitFor(() =>
      expect(screen.getByTestId("pages")).toHaveTextContent("-300"),
    );
  });

  it("swaps the range when min is above max", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?maxPages=300"]} />);

    const minInput = screen.getByLabelText("Minimum pages");
    await user.clear(minInput);
    await user.type(minInput, "500");
    await user.tab();

    await waitFor(() =>
      expect(screen.getByTestId("pages")).toHaveTextContent("300-500"),
    );
  });

  it("keeps focus when tabbing from min to max", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);
    await openSection(user, "Book length (pages)");

    await user.type(screen.getByLabelText("Minimum pages"), "{Backspace}100");
    await user.tab();

    await waitFor(() =>
      expect(screen.getByTestId("pages")).toHaveTextContent("100-"),
    );
    expect(screen.getByLabelText("Maximum pages")).toHaveFocus();
  });

  it("removes the params when the range is reset to the defaults", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?minPages=100&maxPages=500"]} />);

    const minInput = screen.getByLabelText("Minimum pages");
    await user.clear(minInput);
    await user.type(minInput, "0");
    const maxInput = screen.getByLabelText("Maximum pages");
    await user.clear(maxInput);
    await user.type(maxInput, "99999{Enter}");

    await waitFor(() =>
      expect(screen.getByTestId("pages")).toHaveTextContent(/^-$/),
    );
  });

  it("updates the page range when the URL changes", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?minPages=100&maxPages=500"]} />);

    await user.click(screen.getByRole("link", { name: "Go to 250+ pages" }));

    expect(screen.getByLabelText("Minimum pages")).toHaveValue(250);
    expect(screen.getByLabelText("Maximum pages")).toHaveValue(2000);
  });

  it("treats an empty max as no upper limit", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?maxPages=300"]} />);

    const maxInput = screen.getByLabelText("Maximum pages");
    await user.clear(maxInput);
    await user.tab();

    expect(maxInput).toHaveValue(2000);
    await waitFor(() =>
      expect(screen.getByTestId("pages")).toHaveTextContent(/^-$/),
    );
  });

  it("follows the URL again after a committed edit", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);
    await openSection(user, "Book length (pages)");

    await user.type(
      screen.getByLabelText("Minimum pages"),
      "{Backspace}100{Enter}",
    );
    await waitFor(() =>
      expect(screen.getByTestId("pages")).toHaveTextContent("100-"),
    );
    await user.click(screen.getByRole("link", { name: "Go to 250+ pages" }));

    expect(screen.getByLabelText("Minimum pages")).toHaveValue(250);
  });
});
