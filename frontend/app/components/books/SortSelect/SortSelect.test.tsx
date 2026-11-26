import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { SortSelect } from "~/components/books/SortSelect/SortSelect";
import { toast } from "~/components/ui/Toast";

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
  it("uses relevance when the URL has no sort", () => {
    render(<Stub initialEntries={["/"]} />);

    expect(screen.getByLabelText("Sort by")).toHaveTextContent("Relevance");
  });

  it("explains relevance", async () => {
    const user = userEvent.setup();
    render(<Stub initialEntries={["/"]} />);

    await user.click(
      screen.getByRole("button", { name: "What does relevance mean?" }),
    );

    expect(
      await screen.findByText(/the books with the most ratings first/),
    ).toBeInTheDocument();
  });

  it("sets a minimum number of ratings when sorting by highest rating", async () => {
    const addToast = vi.spyOn(toast, "add");
    render(<Stub initialEntries={["/"]} />);

    await selectSort("Rating: high to low");

    await waitFor(() =>
      expect(screen.getByTestId("sort")).toHaveTextContent("rating_desc"),
    );
    expect(screen.getByTestId("minRatings")).toHaveTextContent("10000");
    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: "info" }),
    );
  });

  it("keeps a minimum number of ratings the user has chosen", async () => {
    const addToast = vi.spyOn(toast, "add");
    render(<Stub initialEntries={["/?minRatings=100"]} />);

    await selectSort("Rating: high to low");

    await waitFor(() =>
      expect(screen.getByTestId("sort")).toHaveTextContent("rating_desc"),
    );
    expect(screen.getByTestId("minRatings")).toHaveTextContent("100");
    expect(addToast).not.toHaveBeenCalled();
  });

  it("does not set a minimum number of ratings for other sorts", async () => {
    const addToast = vi.spyOn(toast, "add");
    render(<Stub initialEntries={["/"]} />);

    await selectSort("Title: A-Z");

    await waitFor(() =>
      expect(screen.getByTestId("sort")).toHaveTextContent("title_asc"),
    );
    expect(screen.getByTestId("minRatings")).toBeEmptyDOMElement();
    expect(addToast).not.toHaveBeenCalled();
  });
});
