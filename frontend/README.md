# Readr - frontend

## Getting started

Install [Node.js](https://nodejs.org/en/download) and verify you have `npm` installed as well.

Install [pnpm](https://pnpm.io/) if you haven't already.

The easiest way to install pnpm is to use npm:

```sh
npx get-pnpm
```

To learn about other ways to install pnpm, see the [pnpm installation instructions](https://pnpm.io/installation).

Next, install dependencies:

```sh
cd frontend
pnpm i # or: pnpm install
```

Set up environment variables:

```sh
cd frontend
cp .env.example .env
```

Make sure `VITE_APP_URL` matches the frontend URL.
We need this URL to use as the callback URL for Social OAuth logins - otherwise we will be redirected to the backend at port `3001`, which is not what we want.

Run the application:

```sh
cd frontend
pnpm dev # or: pnpm run dev
```

In order to prepare a production-ready version of the app, run:

```sh
cd frontend
pnpm build # or: pnpm run build
```

## Note on Shadcn CLI

The shadcn CLI which is used to install components using commands like `pnpm dlx shadcn@latest add card` uses a different file name casing style.
While the CLI uses `kebab-case.tsx` as the file name for components, e.g. `alert-dialog.tsx`, we would use `PascalCase.tsx`, e.g. `AlertDialog.tsx`.

If you are adding new Shadcn components to the project using the CLI, please make sure to change the name to the correct casing (PascalCase).

## Testing

### Vitest

Tests are written with [Vitest](https://vitest.dev/) and
[React Testing Library](https://testing-library.com/docs/react-testing-library/intro/),
and run in a simulated browser DOM ([jsdom](https://github.com/jsdom/jsdom)).

Run all tests once:

```sh
cd frontend
pnpm test
```

Run tests in watch mode while developing:

```sh
cd frontend
pnpm test:watch
```

Test files live next to the code they test (`*.test.ts` / `*.test.tsx`).
Shared helpers and fixtures live in `app/test/`:

- `setup.ts` adds the [jest-dom](https://github.com/testing-library/jest-dom)
  matchers (e.g. `toBeInTheDocument`) and clears the DOM and `sessionStorage`
  after every test.
- `renderRoutes.tsx` renders routes with an in-memory router and Apollo's
  `MockedProvider`.
- `mocks.ts` builds GraphQL responses for the mocked API, and `session.ts` holds
  logged-in and logged-out sessions for the mocked auth client.
- `fixtures/` holds sample books, both as components use them and as the API
  returns them.

### What is tested

We test where there is logic, state or several parts working together. Static
markup (like `Header` and `Footer`) is not tested: such tests break on every
intended change without catching real bugs.

- **Component tests** for `BookCard`, `ItemPagination`, `FavoriteButton`,
  `BookFilters` and `SearchBar`: rendering based on props, user interaction
  (clicks, typing), keeping search and filters in sync with the URL, paging, and
  adding and removing favorites.
- **Page tests** for the home page and the book page: showing results from the
  API, sending the search, filters, sort and page to the API, empty results,
  errors, and navigating between the pages.
- **Snapshot test** for `BookCard`. The rendered HTML is stored in
  `__snapshots__/` next to the test and compared on every run. If a markup
  change is intended, update the snapshot with `pnpm test -u`.

### Mocking

No requests are sent to the backend in the frontend tests. GraphQL requests go
to Apollo's `MockedProvider`, which only answers a request with exactly the query
and variables of a mock, so the tests also check that the pages ask the API for
the right data. The auth client is replaced with `vi.mock`. The API itself is
tested in the backend, see the [backend README](../backend/README.md#testing-the-api).

### Playwright (end-to-end tests)

Before running tests for the first time, make sure to install the browsers we will use to test:

```sh
cd frontend
pnpm exec playwright install
```

To run end-to-end (E2E) tests, the database must be running in the background. For further details, see the [backend README](../backend/README.md).
When it's ready, run the following command:

```sh
cd frontend
pnpm e2e
```

The tests will take a while to complete, because we test against multiple browsers.

### Browsers and devices

The application is checked manually in the browsers and screen sizes below.
The grid should show 4/3/2/1 columns as the viewport gets narrower, and the
details view should stack vertically below 900px.

> [!NOTE]
> These checks were done in September, before the move to our GraphQL API and
> before login, the profile page and the filters were added. They will be
> repeated for the current version.

| Browser / device                        | Viewport                      | Result                                                                                            | Date       |
| --------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------- | ---------- |
| Chromium (Claude Code built-in browser) | 1280 × 800 (desktop)          | OK: 4-column grid, details side by side                                                           | 2026-09-16 |
| Chromium (Claude Code built-in browser) | 768 × 1024 (tablet, emulated) | OK: 2-column grid                                                                                 | 2026-09-16 |
| Chromium (Claude Code built-in browser) | 375 × 812 (phone, emulated)   | OK: grid and details stack in one column. The header overlap found on 2026-09-16 was fixed in #35 | 2026-09-18 |
| Safari (macOS)                          | Desktop window                | OK                                                                                                | 2026-09-18 |
| Firefox (macOS)                         | Desktop window                | OK                                                                                                | 2026-09-18 |
| Mobile phone (real device)              | Native, portrait              | OK: single-column grid, details stack vertically                                                  | 2026-09-18 |

## Linting using ESLint

We have enabled the most strict rules for Typescript using [`typescript-eslint`](https://typescript-eslint.io/) and the most strict rules for React using [Eslint React](https://eslint-react.xyz/).

This is done to ensure that the code does not introduce any bugs that can be detected automatically.
Furthermore, it ensures that we write clean and maintainable code that follows a common code style.
