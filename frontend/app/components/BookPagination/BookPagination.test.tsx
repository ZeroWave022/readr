import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookPagination } from "~/components/BookPagination/BookPagination";
import { createRoutesStub } from "react-router";

// Pagination reads and writes the current page in the "page" search param.
const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => <BookPagination totalPages={5} />,
  },
]);

describe("BookPagination", () => {
  it("disables Previous on the first page and Next on the last page", () => {
    const { unmount } = render(<Stub />);

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();

    // A fresh render is needed because the page comes from the URL.
    unmount();
    render(<Stub initialEntries={["/?page=5"]} />);

    expect(screen.getByRole("button", { name: "Previous" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("moves to the next or previous page and scrolls to the top", async () => {
    // jsdom cannot scroll; replace window.scrollTo so it does not warn.
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(vi.fn());
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?page=3"]} />);

    await user.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("4 of 5")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Previous" }));
    await waitFor(() => expect(screen.getByText("3 of 5")).toBeInTheDocument());

    expect(scrollTo).toHaveBeenCalledTimes(2);
  });
});
