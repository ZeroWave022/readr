import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookCard } from "~/components/BookCard/BookCard";
import { bookWithCover as book } from "~/test/fixtures/books";

describe("BookCard", () => {
  it("shows title, authors and year from the book prop", () => {
    render(<BookCard book={book} onBookSelect={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "The Blade Itself" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Joe Abercrombie")).toBeInTheDocument();
    expect(screen.getByText("2001")).toBeInTheDocument();
  });

  it("calls onBookSelect with the book when clicked", async () => {
    const user = userEvent.setup();
    const onBookSelect = vi.fn();
    render(<BookCard book={book} onBookSelect={onBookSelect} />);

    await user.click(
      screen.getByRole("button", { name: "View details for The Blade Itself" }),
    );

    expect(onBookSelect).toHaveBeenCalledTimes(1);
    expect(onBookSelect).toHaveBeenCalledWith(book);
  });

  // Snapshot test: the rendered HTML is saved in __snapshots__/ the first time
  // the test runs. Later runs fail if the markup changes unexpectedly.
  // Run `pnpm test -u` to update the snapshot when a change is intended.
  it("matches the snapshot", () => {
    const { container } = render(
      <BookCard book={book} onBookSelect={vi.fn()} />,
    );

    expect(container).toMatchSnapshot();
  });
});
