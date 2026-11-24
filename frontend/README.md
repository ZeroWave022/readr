# Readr - frontend <!-- omit in toc -->

- [Getting started](#getting-started)
- [Note on Shadcn CLI](#note-on-shadcn-cli)
- [Testing](#testing)
  - [Vitest](#vitest)
  - [What is tested](#what-is-tested)
  - [Mocking](#mocking)
  - [Playwright (E2E tests)](#playwright-e2e-tests)
  - [Browsers and devices](#browsers-and-devices)
- [ESLint](#eslint)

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
  matchers (e.g. `toBeInTheDocument`), replaces browser APIs that jsdom does
  not have (`IntersectionObserver` and `matchMedia`), and clears the DOM and
  `sessionStorage` after every test.
- `renderRoutes.tsx` renders routes inside an in-memory router and a mocked
  Apollo Client.
- `mocks.ts` builds the mocked GraphQL responses that several tests share.
- `session.ts` holds what `authClient.useSession()` returns for a logged-in
  and a logged-out user.
- `fixtures/` holds sample books, both as components use them and as the API
  returns them.

### What is tested

We test where there is logic, state or several parts working together. Static
markup (like `Header` and `Footer`) is not tested: such tests break on every
intended change without catching real bugs.

- **Component tests** for `BookCard`, `ItemPagination`, `FavoriteButton`,
  `BookFilters`, `GenreFilter`, `RadioFilter`, `SearchBar`, `SortSelect` and
  `BookReviews`: rendering based on props, user interaction (clicks, typing),
  keeping search, filters and sorting in sync with the URL, paging, and saving
  favorites and reviews.
- **Page tests** for the home page, the books page, the book page and the
  profile page (`app/routes/`): the whole page is rendered with mocked API
  responses, for example searching, the similar titles and the empty state
  when a search has no results, errors from the API, and browsing from one
  book to the next.
- **Hook tests** for `useBookSearchParams`, `usePageParam`, `useCountUp`,
  `useDataIsDelayed` and `useLogOut`.
- **Snapshot test** for `BookCard`. The rendered HTML is stored in
  `__snapshots__/` next to the test and compared on every run. If a markup
  change is intended, update the snapshot with `pnpm test -u`.

### Mocking

The tests never send real requests. We mock two things:

- **The GraphQL API.** Components that use the API are rendered inside Apollo's `MockedProvider` (through `renderRoutes`), with a list of mocked responses. A request only gets a response if both its query and its variables match a mock, so the tests also check that the components ask the API for the right data. The one exception is `bookFacetsMock` (the filter options on the books page), which answers any variables unless the test passes them, since most tests on that page are not about which options are shown.
- **The session.** The tests mock `~/api/auth` with `vi.mock`, so `authClient.useSession()` returns the logged-in or logged-out user from `app/test/session.ts`, and no requests are sent to the auth server.

The API itself is tested in the backend, see the [backend README](../backend/README.md#testing-the-api).

### Playwright (E2E tests)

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

The tests will take a while to complete, because we test against multiple browsers and run one test at a time (see [project choices and reasoning](../docs/choices-and-reasoning.md#e2e-testing)).

The E2E tests cover signing up, logging in and out, searching, filtering, sorting and paging, favorites, profile settings, the home page, dark mode and using the app with only the keyboard. They also run automatic accessibility checks with [axe](https://github.com/dequelabs/axe-core) on every page, in both light and dark mode.

### Browsers and devices

The current version is checked in Chromium, Firefox and WebKit, and on the
screen sizes of two phones (Pixel 5 and iPhone 12), by the Playwright tests
above.

We also check the layout by hand. The table shows the last round, done on
2026-11-16: in three browsers on macOS at desktop, tablet and phone sizes, and
in Safari on an iPhone 13 mini. Everything looked as intended on macOS. On the
iPhone we found one problem, which is fixed and described under the table.

| Browser                  | Viewport              | Header           | Home page       | Books page                      | Book page                 |
| ------------------------ | --------------------- | ---------------- | --------------- | ------------------------------- | ------------------------- |
| Chrome                   | 1280 × 800            | Navigation links | 4 books per row | Filter sidebar, 3 books per row | Cover next to the details |
| Chrome                   | 768 × 1024            | Navigation links | 2 books per row | Filter button, 2 books per row  | Cover above the details   |
| Chrome                   | 375 × 812             | Menu button      | 1 book per row  | Filter button, 1 book per row   | Cover above the details   |
| Safari                   | 1280 × 800            | Navigation links | 3 books per row | Filter sidebar, 2 books per row | Cover next to the details |
| Safari                   | 800 × 1024            | Navigation links | 2 books per row | Filter button, 2 books per row  | Cover above the details   |
| Safari                   | 768 × 1024            | Menu button      | 2 books per row | Filter button, 2 books per row  | Cover above the details   |
| Safari                   | 375 × 812             | Menu button      | 1 book per row  | Filter button, 1 book per row   | Cover above the details   |
| Firefox                  | 1280 × 800            | Navigation links | 4 books per row | Filter sidebar, 3 books per row | Cover next to the details |
| Firefox                  | 768 × 1024            | Navigation links | 2 books per row | Filter button, 2 books per row  | Cover above the details   |
| Firefox                  | 375 × 812             | Menu button      | 1 book per row  | Filter button, 1 book per row   | Cover above the details   |
| Safari on iPhone 13 mini | Real device, portrait | Menu button      | 1 book per row  | Filter button, 1 book per row   | Cover above the details   |

- **Chrome:** Claude loaded the pages from a local development server at these
  sizes through the Claude in Chrome extension, measured the layout, and
  checked that no page scrolls sideways.
- **Safari and Firefox:** we used Responsive Design Mode ourselves, and also
  opened the filters. They are shown in a drawer when the sidebar is hidden.
- **iPhone:** we opened the deployed application in Safari, and also opened
  the menu and the filters.
- 768 px and 1280 px are widths where the layout changes. At exactly those
  widths Safari showed the layout for narrower screens: the menu button at
  768 px, and one book fewer per row at 1280 px. Safari showed a scrollbar that
  takes up part of the width, which is probably the reason. At 800 px it showed
  the navigation links.
- At 375 px the "Sort by" label on the books page wraps onto two lines.
- On the iPhone, the "Top rated" books on the home page first stayed hidden
  when scrolling (#153). A section on the home page was revealed when 15 % of
  it was on the screen. With one book per row, the section is so tall that
  15 % of it does not fit in Safari on the phone. We reproduced this in Chrome
  with a 375 × 635 viewport. The emulated phone size in the table is 812 px
  tall, which is enough, so the problem did not show up there. It was fixed in
  #154, and the books were shown when we checked the deployed application on
  the phone again.

## ESLint

We have enabled the most strict rules for Typescript using [`typescript-eslint`](https://typescript-eslint.io/) and the most strict rules for React using [Eslint React](https://eslint-react.xyz/).

This is done to ensure that the code does not introduce any bugs that can be detected automatically.
Furthermore, it ensures that we write clean and maintainable code that follows a common code style.
