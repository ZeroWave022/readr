# Readr - instructions for AI agents

This file gives AI coding agents (Claude Code, Cursor, Codex and others) the context they need to work in this repository. It is deliberately short: it points to our documentation instead of repeating it. If this file and the documentation disagree, the documentation wins, and this file should be fixed.

Readr is a web app for searching, filtering, saving and reviewing books, made by group 37 in IT2810 Web Development at NTNU.

## Read these first

| Before you...                                | Read                                                                  |
| -------------------------------------------- | --------------------------------------------------------------------- |
| write or change any code                     | [CONTRIBUTING.md](./CONTRIBUTING.md) (code style, git, issues, PRs)   |
| do anything at all as an AI agent            | [docs/ai-documentation.md](./docs/ai-documentation.md) (our AI rules) |
| change markup, components or styling         | [docs/accessibility.md](./docs/accessibility.md)                      |
| add a query, a request or an asset           | [docs/sustainability.md](./docs/sustainability.md)                    |
| change how search, filters or sorting behave | [docs/choices-and-reasoning.md](./docs/choices-and-reasoning.md)      |
| need to know how the parts fit together      | [docs/infrastructure.md](./docs/infrastructure.md)                    |
| work in the frontend (setup, tests, mocking) | [frontend/README.md](./frontend/README.md)                            |
| work in the backend (database, API tests)    | [backend/README.md](./backend/README.md)                              |

CONTRIBUTING.md uses the RFC 2119 keywords (MUST, SHOULD, MAY). Treat every MUST as a hard requirement.

## Rules for AI agents

These come from [docs/ai-documentation.md](./docs/ai-documentation.md) and are not optional:

- **No git write operations.** Do not commit, push, merge, rebase, stash, reset or switch branches. Read-only commands such as `git status`, `git diff` and `git log` are fine. A team member makes the branch and the commits.
- **Never read, print or copy `.env` files.** This also means not copying a folder that contains one. `.env.example` is fine.
- **Never touch our infrastructure:** the VM, the deployed app or its database. No `ssh`, no deployment commands.
- **Be careful with the local database.** `pnpm db:setup` and `pnpm db:delete` delete it. Ask before running them, and never run destructive SQL (`DROP`, `TRUNCATE`, `DELETE` without `WHERE`), also not as a security test.
- **Mark AI contributions.** Tell the team member what you wrote, so it can be stated in the pull request.
- **Do not over-engineer.** Solve the issue that was asked for, with the simplest solution that fits the existing code. Suggest larger changes instead of making them.
- **Always remind the team member to run the E2E tests** (`pnpm e2e` in `frontend/`) before they commit or open a pull request. They are the only checks that do not run in CI, so nothing else catches a failure there before it reaches `main`. Do this every time, also for changes that seem unrelated to the pages.
- **A human reviews everything.** Explain what you changed and why, and say plainly what you did not check.

## Project layout

Two separate pnpm projects. There is no root `package.json`, so run every command inside `frontend/` or `backend/`.

- `frontend/`: React 19, React Router (SPA, no SSR, base path `/project2/`), Apollo Client, Tailwind CSS v4, shadcn/ui on Base UI.
  - `app/routes/`: one file per page.
  - `app/components/`: `ComponentName/ComponentName.tsx` for shared components, `pageName/ComponentName/ComponentName.tsx` for components used on one page.
  - `app/components/ui/`: shadcn/ui components. Change them as little as possible.
  - `app/hooks/`: data fetching (`useSearchBooks`, `useBookFacets`, ...) and URL state (`useBookSearchParams`).
  - `app/test/`: shared test helpers (`renderRoutes`, `mocks`, fixtures). `e2e/`: Playwright tests.
- `backend/`: Apollo Server on Express, Drizzle ORM, PostgreSQL 18, better-auth.
  - `src/schema/<area>/schema.graphql`: the GraphQL schema, with resolvers in `resolvers/` next to it.
  - `src/db/schema/`: the Drizzle tables and indexes. `drizzle/`: migrations.
  - `tests/`: API tests against a real, temporary Postgres database.
- `docs/`: the documentation that is delivered with the project.

Local addresses: frontend `http://localhost:5173/project2/`, backend `http://localhost:3001/`, development database on port 5433, test database on port 5434. Use `localhost`, not `127.0.0.1`: the backend only accepts requests from `http://localhost:5173` (CORS).

## Commands

```sh
# In frontend/
pnpm dev            # codegen + dev server
pnpm lint
pnpm typecheck
pnpm test           # Vitest, no backend needed
pnpm build
pnpm format:check   # pnpm format to fix
pnpm e2e            # Playwright, not run in CI. Needs the local database with the book dataset

# In backend/
pnpm db:start       # start the local database
pnpm dev            # codegen + server
pnpm lint
pnpm typecheck
pnpm test           # needs PostgreSQL on PATH, uses its own database
pnpm build
pnpm format:check
```

## Things that are easy to get wrong

- **Generated files.** Never edit `*.generated.*` by hand. After changing a `schema.graphql`, run `pnpm codegen` in `backend/` first, then in `frontend/` (the frontend types are generated from the backend schema and from the `gql` documents in `frontend/app`). Backend codegen also creates empty resolver files for new types and fields.
- **Exports go at the end of the file**, components and helper functions inside them use the `function` syntax, and raw SQL is written in UPPERCASE. See CONTRIBUTING.md for the exceptions.
- **`<div>` and `<span>`** are only used where no semantic element fits, and each one in our own components has a comment that says why. Landmarks of the same kind (`<nav>`, `<aside>`) need different labels.
- **Filtering, sorting and counting happen in the database**, never in the client. `searchBooks` and `bookFacets` build their filter with the same function, so keep it that way.
- **The URL holds the search state** (`?q=...&genres=...&sort=...&page=...`). Do not move it into component state.
- **Frontend tests never send real requests.** A GraphQL request only gets a response if a mock matches its query and variables, see the Mocking section in the frontend README.
- **A change to the database schema needs a migration.** `pnpm db:generate --name short_name` creates the migration file from the changes in `src/db/schema/`, and `pnpm db:migrate` then runs the migrations that a database is missing. Both are needed: the file is committed, and every team member and the VM run `db:migrate` to get the change. Ask before doing either.

## Definition of done

1. The checklist under "Pull requests" in CONTRIBUTING.md passes: `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test` and `pnpm build` in both projects.
2. New behavior has tests: API tests for the backend, component or page tests for the frontend.
3. The documentation still describes what the code does. A change in behavior usually means an update in `docs/` or a README. If we made a choice that someone could question, it belongs in `docs/choices-and-reasoning.md`.
4. You have reminded the team member to run `pnpm e2e` before committing, since CI does not run it. If you could not run it yourself, say so.
5. You have told the team member what to commit, what else you could not verify, and that the pull request must mention the AI contribution.

Suggest commits that follow Conventional Commits and a branch name like `feat/short-name`, but let the team member create them.
