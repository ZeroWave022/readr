import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
import { FilterBooksSection } from "~/components/FilterBooksSection/FilterBooksSection";

vi.mock("~/api/useBookFilters", () => ({
  useBookFilters: () => ({
    genres: ["Fantasy", "Romance", "Science Fiction"],
    languages: ["English", "French", "Spanish"],
    loading: false,
    error: undefined,
  }),
}));

// Shows the current filter params so tests can assert what was written to the URL.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return (
    <>
      <p data-testid="genres">{searchParams.getAll("genre").join(",")}</p>
      <p data-testid="language">{searchParams.get("language")}</p>
    </>
  );
}

const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => (
      <>
        <FilterBooksSection />
        <SearchParamProbe />
      </>
    ),
  },
]);

describe("FilterBooksSection", () => {
  it("shows the selected genres from the URL", () => {
    render(<Stub initialEntries={["/?genre=Fantasy&genre=Romance"]} />);

    expect(screen.getByText("Fantasy")).toBeInTheDocument();
    expect(screen.getByText("Romance")).toBeInTheDocument();
  });

  it("adds a selected genre to the URL", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?genre=Fantasy"]} />);

    await user.type(screen.getByLabelText("Genres"), "Sci");
    await user.click(
      await screen.findByRole("option", { name: "Science Fiction" }),
    );

    await waitFor(() =>
      expect(screen.getByTestId("genres")).toHaveTextContent(
        "Fantasy,Science Fiction",
      ),
    );
  });

  it("shows the selected language from the URL", () => {
    render(<Stub initialEntries={["/?language=French"]} />);

    expect(screen.getByLabelText("Language")).toHaveValue("French");
  });

  it("sets the selected language in the URL", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);

    await user.type(screen.getByLabelText("Language"), "Spa");
    await user.click(await screen.findByRole("option", { name: "Spanish" }));

    await waitFor(() =>
      expect(screen.getByTestId("language")).toHaveTextContent("Spanish"),
    );
  });
});
