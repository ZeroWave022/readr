import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { App } from "./App.tsx";

// Created outside the component tree so the cache survives re-renders.
// With the help of claude, these were the default options that suited our needs the best.
// staleTime is how long fetched data counts as fresh. Stale data is not refetched right away,
// only the next time it is needed, e.g. when a component using it mounts.
// refetchOnWindowFocus is whether to refetch the data when the window is focused.
// retry is the number of times to retry the request if it fails. OpenLibrary has a rate limit of 1 request per second.
// Since we're building a digital library, we don't need to refresh the data too often, and I think these settings will work for us.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
