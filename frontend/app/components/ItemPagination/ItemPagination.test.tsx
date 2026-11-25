import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ItemPagination } from "~/components/ItemPagination/ItemPagination";

// Pagination reads and writes the current page in the "page" search param.
const Stub = createRoutesStub([
  {
    path: "/",
    Component: () => <ItemPagination totalPages={5} />,
  },
]);

// jsdom has no matchMedia, which is used to check for reduced motion
function prefersReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: reduce })),
  );
}

const currentPage = () =>
  screen.getByRole("link", { current: "page" }).textContent;

describe("ItemPagination", () => {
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
    prefersReducedMotion(false);
    const user = userEvent.setup();
    render(<Stub initialEntries={["/?page=3"]} />);

    await user.click(screen.getByRole("link", { name: "Go to next page" }));
    await waitFor(() => expect(currentPage()).toBe("4"));

    await user.click(screen.getByRole("link", { name: "Go to previous page" }));
    await waitFor(() => expect(currentPage()).toBe("3"));

    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("scrolls without animation when the user prefers reduced motion", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(vi.fn());
    prefersReducedMotion(true);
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

  it("can use another search param, so a page can have more than one list", () => {
    const ReviewsStub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <ItemPagination totalPages={5} searchParam="reviewPage" />
        ),
      },
    ]);
    render(<ReviewsStub initialEntries={["/?page=4&reviewPage=2"]} />);

    expect(currentPage()).toBe("2");
    expect(
      screen.getByRole("link", { name: "Go to next page" }),
    ).toHaveAttribute("href", "/?page=4&reviewPage=3");
  });
});
