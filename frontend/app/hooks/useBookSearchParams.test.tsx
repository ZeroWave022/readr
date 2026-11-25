import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { MAX_GENRES, MAX_QUERY_LENGTH } from "~/lib/constants";

function renderWithUrl(url: string) {
  return renderHook(() => useBookSearchParams(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    ),
  });
}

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
