import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
import { FilterBooksSection } from "~/components/FilterBooksSection/FilterBooksSection";

vi.mock("~/api/useGenres", () => ({
  useGenres: () => ({
    genres: ["Fantasy", "Romance", "Science Fiction"],
    loading: false,
    error: undefined,
  }),
}));

// Shows the current "genre" params so tests can assert what was written to the URL.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return <p data-testid="genres">{searchParams.getAll("genre").join(",")}</p>;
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
});
