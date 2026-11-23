# Readr - instructions for AI agents

This file gives AI coding agents (Claude Code, Cursor, Codex and others) the context they need to work in this repository. It is deliberately short: it points to our documentation instead of repeating it, so each rule is written in one place. Only what is specific to AI agents is written here. If this file and the documentation disagree, the documentation wins, and this file should be fixed.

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
| change the GraphQL schema or a query         | "Generated files" in [CONTRIBUTING.md](./CONTRIBUTING.md)             |
| change the database schema                   | "After changing the database schema" in the backend README            |

Read the file before you start, not when something fails. CONTRIBUTING.md uses the RFC 2119 keywords (MUST, SHOULD, MAY). Treat every MUST as a hard requirement.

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

The frontend and the backend are separate, each with its own `package.json`. There is no `package.json` in the root, so run every command inside `frontend/` or `backend/`.

- `frontend/`: React, React Router (SPA, no SSR, base path `/project2/`), Apollo Client, Tailwind CSS, shadcn/ui on Base UI. Pages are in `app/routes/`, components in `app/components/`, data fetching and URL state in `app/hooks/`, shared test helpers in `app/test/` and Playwright tests in `e2e/`.
- `backend/`: Apollo Server on Express, Drizzle ORM, PostgreSQL, better-auth. The GraphQL schema and resolvers are in `src/schema/`, the tables in `src/db/schema/`, migrations in `drizzle/` and API tests in `tests/`.
- `docs/`: the documentation that is delivered with the project.

How to install, run and test the frontend and the backend is described in their READMEs, and the commands to run before a pull request are in the checklist in CONTRIBUTING.md. Use `http://localhost:5173/project2/` and not `127.0.0.1` when you open the app: the backend only accepts requests from `localhost` (CORS).

## Definition of done

1. Every command in the checklist under "Pull requests" in CONTRIBUTING.md passes, for both the frontend and the backend.
2. New behavior has tests: API tests for the backend, component or page tests for the frontend.
3. The documentation still describes what the code does. A change in behavior usually means an update in `docs/` or a README. A larger choice that someone could question belongs in `docs/choices-and-reasoning.md`. A small or obvious change does not: a comment in the code is enough, so ask before adding a section there.
4. You have told the team member what to commit, what you could not verify (often the E2E tests), and that the pull request must mention the AI contribution.

Suggest commits that follow Conventional Commits and a branch name like `feat/short-name`, but let the team member create them.
