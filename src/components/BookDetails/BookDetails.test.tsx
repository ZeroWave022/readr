import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookDetails } from "./BookDetails";
import { fetchWork } from "../../api/openLibrary";
import { renderWithQueryClient } from "../../test/renderWithQueryClient";
import { bookWithCover as book } from "../../test/fixtures/books";
import workResponse from "../../test/fixtures/workResponse.json";

// BookDetails loads the description through useBookDescription -> fetchWork.
// Mock fetchWork so the component gets the saved work from the fixture.
vi.mock(import("../../api/openLibrary"), async (importOriginal) => ({
  ...(await importOriginal()),
  fetchWork: vi.fn(),
}));

describe("BookDetails", () => {
  it("shows the description once it has loaded", async () => {
    vi.mocked(fetchWork).mockResolvedValue(workResponse);

    renderWithQueryClient(
      <BookDetails
        book={book}
        books={[book]}
        onGoBack={() => {}}
        onBookSelect={() => {}}
      />,
    );

    expect(screen.getByText("Loading description...")).toBeInTheDocument();
    expect(await screen.findByText(/Logen Ninefingers/)).toBeInTheDocument();
    expect(fetchWork).toHaveBeenCalledWith(book.id);
  });

  it("calls onGoBack when the back button is clicked", async () => {
    vi.mocked(fetchWork).mockResolvedValue(workResponse);
    const user = userEvent.setup();
    const onGoBack = vi.fn();
    renderWithQueryClient(
      <BookDetails
        book={book}
        books={[book]}
        onGoBack={onGoBack}
        onBookSelect={() => {}}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Go back" }));

    expect(onGoBack).toHaveBeenCalledTimes(1);
  });
});
