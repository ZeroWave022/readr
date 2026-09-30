import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookGrid } from "~/components/BookGrid/BookGrid";
import { toBook } from "~/api/openLibrary";
import { renderWithQueryClient } from "~/test/renderWithQueryClient";
import searchResponse from "~/test/fixtures/searchResponse.json";
import { useBooks } from "~/api/useBooks";

// Helper to create mock booksQuery results
function createMockBooksQuery(overrides = {}) {
  return {
    data: { numFound: 118610, books: searchResponse.docs.map(toBook) },
    isPending: false,
    isError: false,
    error: null,
    ...overrides,
  } as ReturnType<typeof useBooks>;
}

// Renders BookGrid with sensible defaults; tests override only what they need.
function renderBookGrid(props: Partial<ComponentProps<typeof BookGrid>> = {}) {
  return renderWithQueryClient(
    <BookGrid
      page={1}
      onBookSelect={vi.fn()}
      onPageChange={vi.fn()}
      onSearchChange={vi.fn()}
      search={{
        query: "",
      }}
      booksQuery={createMockBooksQuery()}
      {...props}
    />,
  );
}

describe("BookGrid", () => {
  it("shows a loading message when data is pending", () => {
    renderBookGrid({
      booksQuery: createMockBooksQuery({ isPending: true }),
    });

    expect(screen.getByRole("status")).toHaveTextContent("Loading books...");
  });

  it("shows one card per book when data loads", () => {
    renderBookGrid({
      booksQuery: createMockBooksQuery({ isPending: false }),
    });

    expect(screen.getByText("The Blade Itself")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(5);
  });

  it("shows the correct page count", () => {
    renderBookGrid({ page: 3 });

    // 118610 books in the fixture / 12 per page = 9885 pages
    expect(screen.getByText("3 of 9885")).toBeInTheDocument();
  });

  it("calls onPageChange when the Next button is clicked", async () => {
    // jsdom cannot scroll; replace window.scrollTo so Pagination does not warn.
    vi.spyOn(window, "scrollTo").mockImplementation(vi.fn());
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    renderBookGrid({ onPageChange });

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("shows an error message when an error occurs", () => {
    renderBookGrid({
      booksQuery: createMockBooksQuery({
        isPending: false,
        isError: true,
        error: new Error("Open Library search failed with status 500"),
      }),
    });

    expect(
      screen.getByText("Error: Open Library search failed with status 500"),
    ).toBeInTheDocument();
  });

  it("shows a message when no books match the search", () => {
    renderBookGrid({
      booksQuery: createMockBooksQuery({
        data: { numFound: 0, books: [] },
      }),
    });

    expect(
      screen.getByText("No books found for this search"),
    ).toBeInTheDocument();
  });
});
