import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { parsePageNum, useBookSearchParams } from "~/hooks/useBookSearchParams";
import { MAX_GENRES, MAX_PAGE, MAX_QUERY_LENGTH } from "~/lib/constants";

function renderWithUrl(url: string) {
  return renderHook(() => useBookSearchParams(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    ),
  });
}

describe("parsePageNum", () => {
  it("falls back to page 1 for missing or invalid values", () => {
    expect(parsePageNum(null)).toBe(1);
    expect(parsePageNum("0")).toBe(1);
    expect(parsePageNum("-3")).toBe(1);
    expect(parsePageNum("abc")).toBe(1);
  });

  it("caps the page so the offset fits in a GraphQL Int", () => {
    expect(parsePageNum("999999999999")).toBe(MAX_PAGE);
  });
});

describe("useBookSearchParams", () => {
  it("cuts a long query from the URL", () => {
    const { result } = renderWithUrl(`/?q=${"a".repeat(250)}`);

    expect(result.current.query).toBe("a".repeat(MAX_QUERY_LENGTH));
  });

  it("keeps only the first genres from the URL", () => {
    const genres = Array.from({ length: 20 }, (_, i) => `Genre${i}`);
    const query = genres.map((genre) => `genres=${genre}`).join("&");
    const { result } = renderWithUrl(`/?${query}`);

    expect(result.current.filters.genres).toEqual(genres.slice(0, MAX_GENRES));
  });

  it("counts each filter in use once, including a minimum of 0 ratings", () => {
    const { result } = renderWithUrl(
      "/?genres=Fantasy&genres=Romance&minRatings=0&q=dune",
    );

    expect(result.current.activeFiltersCount).toBe(2);
  });
});
