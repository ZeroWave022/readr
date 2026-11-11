import { afterEach, describe, expect, it, vi } from "vitest";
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

const currentPage = () =>
  screen.getByRole("link", { current: "page" }).textContent;

function prefersReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: reduce })),
  );
}

describe("BookPagination", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("disables Previous on the first page and Next on the last page", () => {
    const { unmount } = render(<Stub />);

    const previous = () =>
      screen.getByRole("link", { name: "Go to previous page" });
    const next = () => screen.getByRole("link", { name: "Go to next page" });

    expect(previous()).toHaveAttribute("aria-disabled", "true");
    expect(next()).toHaveAttribute("aria-disabled", "false");

    // A fresh render is needed because the page comes from the URL.
    unmount();
    render(<Stub initialEntries={["/?page=5"]} />);

    expect(previous()).toHaveAttribute("aria-disabled", "false");
    expect(next()).toHaveAttribute("aria-disabled", "true");
  });

  it("moves to the next or previous page and scrolls to the top", async () => {
    prefersReducedMotion(false);
    // jsdom cannot scroll; replace window.scrollTo so it does not warn.
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(vi.fn());
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?page=3"]} />);

    await user.click(screen.getByRole("link", { name: "Go to next page" }));
    await waitFor(() => expect(currentPage()).toBe("4"));

    await user.click(screen.getByRole("link", { name: "Go to previous page" }));
    await waitFor(() => expect(currentPage()).toBe("3"));

    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("scrolls to the top without animation when the user prefers reduced motion", async () => {
    prefersReducedMotion(true);
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(vi.fn());
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?page=3"]} />);

    await user.click(screen.getByRole("link", { name: "Go to next page" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  });

  it("keeps the search and filters when changing page", () => {
    render(<Stub initialEntries={["/?q=blade&genres=Fantasy&page=2"]} />);

    expect(
      screen.getByRole("link", { name: "Go to next page" }),
    ).toHaveAttribute("href", "/?q=blade&genres=Fantasy&page=3");
  });

  it.each(["abc", "0", "-2", "1.5"])(
    "treats page=%s as the first page",
    (page) => {
      render(<Stub initialEntries={[`/?page=${page}`]} />);

      expect(currentPage()).toBe("1");
      expect(
        screen.getByRole("link", { name: "Go to previous page" }),
      ).toHaveAttribute("aria-disabled", "true");
    },
  );
});
