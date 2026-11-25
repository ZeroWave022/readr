import { ApolloClient, ApolloLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FAVORITE_BOOK_IDS } from "~/hooks/useFavoriteBooks";
import { useLogOut } from "~/hooks/useLogOut";

// The order of the steps matters, so each one adds its name to this list
const steps = vi.hoisted((): string[] => []);

vi.mock("~/api/auth", () => ({
  authClient: {
    signOut: vi.fn(() => {
      steps.push("signOut");
      return Promise.resolve();
    }),
  },
}));

afterEach(() => {
  steps.length = 0;
  vi.unstubAllGlobals();
});

describe("useLogOut", () => {
  it("signs out, clears the user's data from the cache and reloads the page", async () => {
    const client = new ApolloClient({
      cache: new InMemoryCache(),
      link: ApolloLink.empty(),
    });
    // Data that belongs to the logged-in user
    client.writeQuery({
      query: FAVORITE_BOOK_IDS,
      data: { favoriteBookIds: [1, 2, 3] },
    });
    expect(client.readQuery({ query: FAVORITE_BOOK_IDS })).toEqual({
      favoriteBookIds: [1, 2, 3],
    });

    client.onClearStore(() => {
      steps.push("clearStore");
      return Promise.resolve();
    });
    // jsdom can't reload the page. Nothing else in this test reads the location
    vi.stubGlobal("location", { reload: () => steps.push("reload") });

    const { result } = renderHook(() => useLogOut(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ApolloProvider client={client}>{children}</ApolloProvider>
      ),
    });
    await result.current();

    expect(steps).toEqual(["signOut", "clearStore", "reload"]);
    expect(client.readQuery({ query: FAVORITE_BOOK_IDS })).toBeNull();
  });
});
