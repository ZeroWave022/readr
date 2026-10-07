import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { Header } from "~/components/Header/Header";
import { Footer } from "~/components/Footer/Footer";
import {
  Meta,
  Links,
  Outlet,
  ScrollRestoration,
  Scripts,
  isRouteErrorResponse,
} from "react-router";
import { MainLoading } from "~/components/MainLoading/MainLoading";
import type { Route } from "./+types/root";
import { ApolloClient } from "@apollo/client";
import { HttpLink } from "@apollo/client";
import { InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { Toaster } from "~/components/ui/Toast";
import { TooltipProvider } from "~/components/ui/Tooltip";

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

const apolloClient = new ApolloClient({
  link: new HttpLink({ uri: "http://localhost:3001/graphql" }),
  cache: new InMemoryCache(),
});

export function HydrateFallback() {
  return <MainLoading />;
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Readr</title>
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/favicon/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon/favicon-16x16.png"
        />
        <link rel="manifest" href="/favicon/site.webmanifest" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap"
          rel="stylesheet"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <ApolloProvider client={apolloClient}>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <Header />
              {children}
              <Footer />
              <ScrollRestoration />
              <Scripts />
              <Toaster />
            </TooltipProvider>
          </QueryClientProvider>
        </ApolloProvider>
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre style={{ width: "100%", overflowX: "auto" }}>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
