# IT2810 Gruppe 37: Readr (Prosjekt 2)

## Specification for first delivery

The specification for the first delivery is in [specifications.md](specifications.md).

---

Repository for team IT2810-H26-T37 in IT2810-H26.

Visit our project here: [Readr](http://it2810-37.idi.ntnu.no/project2/)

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
pnpm i # or: pnpm install
```

Run the application:

```sh
pnpm dev # or: pnpm run dev
```

In order to prepare a production-ready version of the app, run:

```sh
pnpm build # or: pnpm run build
```

## Testing

Tests are written with [Vitest](https://vitest.dev/) and
[React Testing Library](https://testing-library.com/docs/react-testing-library/intro/),
and run in a simulated browser DOM ([jsdom](https://github.com/jsdom/jsdom)).

Run all tests once:

```sh
pnpm test
```

Run tests in watch mode while developing:

```sh
pnpm test:watch
```

Test files live next to the code they test (`*.test.ts` / `*.test.tsx`).
Shared helpers and fixtures live in `app/test/`:

- `setup.ts` adds the [jest-dom](https://github.com/testing-library/jest-dom)
  matchers (e.g. `toBeInTheDocument`) and clears the DOM and `localStorage`
  after every test.
- `renderWithQueryClient.tsx` renders components inside a
  `QueryClientProvider`, which components that use `useBooks` need.
- `fixtures/` holds saved Open Library responses (a search and a work) and a
  sample book.

### What is tested

We test where there is logic, state or several parts working together. Static
markup (like `Header` and `Footer`) is not tested: such tests break on every
intended change without catching real bugs.

- **Unit tests** for the API layer (`app/api/openLibrary.test.ts`): `toBook`
  and `toDescription` map Open Library data to our types (with fallbacks for
  missing fields), and `searchBooks` and `fetchWork` build the right request
  and throw on HTTP errors.
- **Component tests** for `BookCard`, `BookDetails`, `FavoriteButton`,
  `Pagination`, `SearchBar` and `BookGrid`: rendering based on props, user
  interaction (clicks, typing) and state (favorites in `localStorage`; loading,
  error and empty states; paging; loading the description).
- **Snapshot test** for `BookCard`. The rendered HTML is stored in
  `__snapshots__/` next to the test and compared on every run. If a markup
  change is intended, update the snapshot with `pnpm test -u`.
- **Integration test** for `App`: selecting a book shows its details and
  description, and going back shows the grid again without a new API request.

### Mocking

No test sends requests to openlibrary.org:

- `openLibrary.test.ts` replaces the global `fetch` with a mock (`vi.spyOn`)
  that answers with the saved responses in `app/test/fixtures/`.
- The `App` and `BookDetails` tests replace `searchBooks` and `fetchWork`
  with mocks (`vi.mock`), so the components receive the fixture data
  (`searchResponse.json`, `workResponse.json`) right away.
- `BookGrid` does not fetch anything itself; its tests pass a fake query
  result in as a prop.

### Browsers and devices

The application is checked manually in the browsers and screen sizes below.
The grid should show 4/3/2/1 columns as the viewport gets narrower, and the
details view should stack vertically below 900px.

| Browser / device                        | Viewport                      | Result                                                                                            | Date       |
| --------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------- | ---------- |
| Chromium (Claude Code built-in browser) | 1280 × 800 (desktop)          | OK: 4-column grid, details side by side                                                           | 2026-09-16 |
| Chromium (Claude Code built-in browser) | 768 × 1024 (tablet, emulated) | OK: 2-column grid                                                                                 | 2026-09-16 |
| Chromium (Claude Code built-in browser) | 375 × 812 (phone, emulated)   | OK: grid and details stack in one column. The header overlap found on 2026-09-16 was fixed in #35 | 2026-09-18 |
| Safari (macOS)                          | Desktop window                | OK                                                                                                | 2026-09-18 |
| Firefox (macOS)                         | Desktop window                | OK                                                                                                | 2026-09-18 |
| Mobile phone (real device)              | Native, portrait              | OK: single-column grid, details stack vertically                                                  | 2026-09-18 |

## Working in this repository

`main` is protected — you cannot push to it directly. Work on a branch and
open a pull request:

```bash
git checkout -b my-feature
git push -u origin my-feature
```

Before a pull request can be merged:

1. **A member of IT2810-H26-T37 must approve it.** You cannot approve your own pull
   request, and approvals from staff do not count — you review each other's
   code.
2. **Every review comment must be marked resolved.** Reply to each one, fix it
   or explain why not, then click _Resolve conversation_.
3. **Pushing new commits dismisses the approval**, so if you change something
   after being approved, ask for another review. This is deliberate: what was
   approved is what gets merged.

## Linting using ESLint

We have enabled the most strict rules for Typescript using [`typescript-eslint`](https://typescript-eslint.io/) and the most strict rules for React using [Eslint React](https://eslint-react.xyz/).

This is done to ensure that the code does not introduce any bugs that can be detected automatically.
Furthermore, it ensures that we write clean and maintainable code that follows a common code style.

## Project choices and reasoning

TBA

## Use of AI in this project

We have used Claude (through Claude Code) as a tool during development. In
short, it was used for:

- **Code review and requirements checks.** Reviewing our own code before
  pull requests, and checking the project against the functional and
  technical requirements.
- **Test setup.** Setting up Vitest and React Testing Library and writing the
  initial tests. We then removed the tests that did not add value and wrote
  new ones ourselves (for example the tests for `fetchWork`, `toDescription`
  and `SearchBar`).
- **Understanding.** Explaining how mocking, spies and `vi.mock` work, so that
  we can explain every test in the project ourselves. Team members less experienced
  with React and TypeScript also found AI useful as a resource to ask questions
  about concepts while learning and working with the project.
- **Open Library API.** Working out the shape of some API responses, such as
  the `description` field of a work.

Where AI contributed directly to a piece of code, there is a comment saying
so, for example in [app/api/types.ts](app/api/types.ts) and
[app/root.tsx](app/root.tsx).
