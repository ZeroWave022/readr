import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { usePageParam } from "~/hooks/usePageParam";
import { MAX_PAGE } from "~/lib/constants";

function renderWithUrl(url: string, param?: string) {
  return renderHook(() => usePageParam(param), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    ),
  });
}

describe("usePageParam", () => {
  it("reads the page from the URL", () => {
    const { result } = renderWithUrl("/?page=3");

    expect(result.current.page).toBe(3);
    expect(result.current.isInvalid).toBe(false);
  });

  it("uses page 1 when the URL has no page", () => {
    const { result } = renderWithUrl("/");

    expect(result.current.page).toBe(1);
    expect(result.current.isInvalid).toBe(false);
  });

  it.each(["0", "-3", "abc", "2.5", "", String(MAX_PAGE + 1)])(
    "marks the page %s as invalid and uses page 1",
    (page) => {
      const { result } = renderWithUrl(`/?page=${page}`);

      expect(result.current.page).toBe(1);
      expect(result.current.isInvalid).toBe(true);
    },
  );

  it("removes only its own param from the first page URL", () => {
    const { result } = renderWithUrl(
      "/?q=dune&page=abc&reviewPage=2",
      "reviewPage",
    );

    expect(result.current.page).toBe(2);
    expect(result.current.firstPageSearch).toBe("q=dune&page=abc");
  });
});
