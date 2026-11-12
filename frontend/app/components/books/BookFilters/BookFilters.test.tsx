import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { createRoutesStub, Link, useSearchParams } from "react-router";
import { BookFilters } from "~/components/books/BookFilters/BookFilters";
import { toast } from "~/components/ui/Toast";

vi.mock("~/hooks/useBookFilters", () => ({
  useBookFilters: () => ({
    genres: ["Fantasy", "Romance", "Science Fiction"],
    languages: ["English", "French", "Spanish"],
    bookFormats: ["Paperback", "Hardcover"],
    loading: false,
    error: undefined,
  }),
}));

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
  it("shows the selected genres from the URL", () => {
    render(<Stub initialEntries={["/?genres=Fantasy&genres=Romance"]} />);

    expect(screen.getByRole("checkbox", { name: "Fantasy" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Romance" })).toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "Science Fiction" }),
    ).not.toBeChecked();
  });

  it("adds a selected genre to the URL", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?genres=Fantasy"]} />);

    await user.click(screen.getByRole("checkbox", { name: "Science Fiction" }));

    await waitFor(() =>
      expect(screen.getByTestId("genres")).toHaveTextContent(
        "Fantasy,Science Fiction",
      ),
    );
  });

  it("shows an error and keeps the genres when selecting more than 15", async () => {
    const addToast = vi.spyOn(toast, "add");
    const user = userEvent.setup();
    const fifteenGenres = Array.from({ length: 15 }, (_, i) => `Genre${i}`);
    const query = fifteenGenres.map((genre) => `genres=${genre}`).join("&");
    render(<Stub initialEntries={[`/?${query}`]} />);

    await user.click(screen.getByRole("checkbox", { name: "Science Fiction" }));

    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: "error" }),
    );
    expect(screen.getByTestId("genres")).toHaveTextContent(
      fifteenGenres.join(","),
    );
  });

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

  it("shows the selected language from the URL", () => {
    render(<Stub initialEntries={["/?language=French"]} />);

    expect(screen.getByRole("radio", { name: "French" })).toBeChecked();
  });

  it("sets the selected language in the URL", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);

    await openSection(user, "Language");
    await user.click(screen.getByRole("radio", { name: "Spanish" }));

    await waitFor(() =>
      expect(screen.getByTestId("language")).toHaveTextContent("Spanish"),
    );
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
