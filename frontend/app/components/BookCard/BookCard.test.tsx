import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { BookCard } from "~/components/BookCard/BookCard";
import { bookWithCover as book } from "~/test/fixtures/books";
import { createRoutesStub } from "react-router";

const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => <BookCard book={book} />,
  },
]);

describe("BookCard", () => {
  it("shows title, authors and year from the book prop", () => {
    render(<Stub />);

    expect(
      screen.getByRole("heading", { name: "The Blade Itself" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Joe Abercrombie")).toBeInTheDocument();
    expect(screen.getByText("2001")).toBeInTheDocument();
  });

  it("links to the book's details page, keeping the current search", () => {
    render(<Stub initialEntries={["/?q=fantasy"]} />);

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      `/book/${book.id}?q=fantasy`,
    );
  });

  // Snapshot test: the rendered HTML is saved in __snapshots__/ the first time
  // the test runs. Later runs fail if the markup changes unexpectedly.
  // Run `pnpm test -u` to update the snapshot when a change is intended.
  it("matches the snapshot", () => {
    const { container } = render(<Stub />);

    expect(container).toMatchSnapshot();
  });
});
