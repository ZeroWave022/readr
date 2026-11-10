import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
import { SortSelect } from "~/components/books/SortSelect/SortSelect";

// Shows the current params so tests can assert what was written to the URL.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return (
    <>
      <p data-testid="sort">{searchParams.get("sort")}</p>
      <p data-testid="minRatings">{searchParams.get("minRatings")}</p>
    </>
  );
}

const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => (
      <>
        <SortSelect />
        <SearchParamProbe />
      </>
    ),
  },
]);

async function selectSort(name: string) {
  const user = userEvent.setup();
  await user.click(screen.getByLabelText("Sort by"));
  await user.click(await screen.findByRole("option", { name }));
}

describe("SortSelect", () => {
  it("sets a minimum number of ratings when sorting by highest rating", async () => {
    render(<Stub initialEntries={["/"]} />);

    await selectSort("Rating: high to low");

    await waitFor(() =>
      expect(screen.getByTestId("sort")).toHaveTextContent("rating_desc"),
    );
    expect(screen.getByTestId("minRatings")).toHaveTextContent("10000");
  });

  it("keeps a higher minimum number of ratings", async () => {
    render(<Stub initialEntries={["/?minRatings=100000"]} />);

    await selectSort("Rating: high to low");

    await waitFor(() =>
      expect(screen.getByTestId("sort")).toHaveTextContent("rating_desc"),
    );
    expect(screen.getByTestId("minRatings")).toHaveTextContent("100000");
  });

  it("does not set a minimum number of ratings for other sorts", async () => {
    render(<Stub initialEntries={["/"]} />);

    await selectSort("Title: A-Z");

    await waitFor(() =>
      expect(screen.getByTestId("sort")).toHaveTextContent("title_asc"),
    );
    expect(screen.getByTestId("minRatings")).toBeEmptyDOMElement();
  });
});
