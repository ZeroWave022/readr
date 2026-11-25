import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { SearchBar } from "~/components/books/SearchBar/SearchBar";
import { toast } from "~/components/ui/Toast";

// Shows the current "q" param so tests can assert what SearchBar wrote to the URL.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return <p data-testid="query">{searchParams.get("q") ?? ""}</p>;
}

const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => (
      <>
        <SearchBar />
        <SearchParamProbe />
      </>
    ),
  },
]);

describe("SearchBar", () => {
  it("shows the query from the URL", () => {
    render(<Stub initialEntries={["/?q=The%20Blade%20Itself"]} />);

    expect(
      screen.getByRole("searchbox", { name: "Search for books" }),
    ).toHaveValue("The Blade Itself");
  });

  it("writes the typed query to the URL after the debounce", async () => {
    const user = userEvent.setup();
    render(<Stub />);

    const searchbox = screen.getByRole("searchbox", {
      name: "Search for books",
    });
    await user.type(searchbox, "T");

    // The input updates immediately, the URL only after the debounce.
    expect(searchbox).toHaveValue("T");
    expect(screen.getByTestId("query")).toBeEmptyDOMElement();

    await waitFor(
      () => expect(screen.getByTestId("query")).toHaveTextContent("T"),
      { timeout: 2000 },
    );
  });

  it("cuts the query at 200 characters and shows an error", async () => {
    const addToast = vi.spyOn(toast, "add");
    const user = userEvent.setup();
    render(<Stub />);

    const searchbox = screen.getByRole("searchbox", {
      name: "Search for books",
    });
    await user.click(searchbox);
    await user.paste("a".repeat(250));
    await user.type(searchbox, "b");

    expect(searchbox).toHaveValue("a".repeat(200));
    expect(addToast).toHaveBeenCalledTimes(1);
    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: "error" }),
    );
  });

  it("shows the number of active filters", () => {
    render(<Stub initialEntries={["/?language=English&genres=Fantasy"]} />);

    expect(
      screen.getByRole("button", { name: "Filter books" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("2 filters active")).toHaveTextContent("2");
  });

  it("counts the page range as one filter", () => {
    render(<Stub initialEntries={["/?minPages=100&maxPages=300"]} />);

    expect(screen.getByLabelText("1 filter active")).toHaveTextContent("1");
  });
});
