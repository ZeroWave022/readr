import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router";

import { Footer } from "~/components/Footer/Footer";
import { Header } from "~/components/Header/Header";
import { MainLoading } from "~/components/MainLoading/MainLoading";
import { buttonVariants } from "~/components/ui/Button";
import { Toaster } from "~/components/ui/Toast";
import { TooltipProvider } from "~/components/ui/Tooltip";
import { ThemeProvider, ThemeScript } from "~/lib/themeProvider";
import { cn } from "~/lib/utils";

import type { Route } from "./+types/root";
import "./index.css";

// Created outside the component tree so the cache survives re-renders.
const apolloClient = new ApolloClient({
  link: new HttpLink({
    uri: (import.meta.env.VITE_API_URL as string) || "http://localhost:3001/",
    credentials: "include",
  }),
  cache: new InMemoryCache(),
});

export function HydrateFallback() {
  return <MainLoading />;
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: ThemeScript adds the theme class before hydration.
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href={`${import.meta.env.BASE_URL}favicon/apple-touch-icon.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href={`${import.meta.env.BASE_URL}favicon/favicon-32x32.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href={`${import.meta.env.BASE_URL}favicon/favicon-16x16.png`}
        />
        <link
          rel="manifest"
          href={`${import.meta.env.BASE_URL}favicon/site.webmanifest`}
        />
        <ThemeScript />
        <Meta />
        <Links />
      </head>
      <body>
        <ThemeProvider>
          <ApolloProvider client={apolloClient}>
            <TooltipProvider>
              <a
                href="#main-content"
                className={cn(
                  buttonVariants(),
                  "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50",
                )}
              >
                Skip to main content
              </a>
              <Header />
              {/* The <div> provides one shared focus target for the skip link, since each route renders its own <main> element. */}
              <div
                id="main-content"
                tabIndex={-1}
                className="flex flex-1 flex-col outline-none"
              >
                {children}
              </div>
              <Footer />
              <ScrollRestoration />
              <Scripts />
              <Toaster />
            </TooltipProvider>
          </ApolloProvider>
        </ThemeProvider>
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
      <title>{`${message === "404" ? "Page not found" : "Error"} | Readr`}</title>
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
