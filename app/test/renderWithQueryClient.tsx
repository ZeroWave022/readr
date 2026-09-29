import type { PropsWithChildren, ReactElement } from "react";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Components that use TanStack Query (via useBooks) must be rendered inside a
// QueryClientProvider. Every test gets a fresh client so cached data never leaks
// between tests. retry is off so error tests fail immediately instead of
// waiting for retries. staleTime matches main.tsx so cached data is reused.
function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 10 * 60 * 1000 },
    },
  });
}

// Wrapper for renderHook(), e.g. renderHook(() => useBooks(...), { wrapper: createQueryClientWrapper() })
function createQueryClientWrapper() {
  const queryClient = createQueryClient();
  return function QueryClientWrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

// Drop-in replacement for render() from Testing Library.
function renderWithQueryClient(ui: ReactElement) {
  return render(ui, { wrapper: createQueryClientWrapper() });
}

export { createQueryClientWrapper, renderWithQueryClient };
