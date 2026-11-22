---
name: pre-pr-check
description: Run the pull request checklist from CONTRIBUTING.md in both projects and report what passed. Use before a team member commits or opens a pull request, or when asked whether the changes are ready.
---

Check that the current changes are ready for a pull request. Do not fix anything larger than formatting without asking, and do not run any git write commands.

## 1. Run the automatic checks

These are the commands from the checklist in CONTRIBUTING.md, which are the same ones CI runs. Run each command and note whether it passed. Keep going when one fails, so the report covers everything.

In `frontend/`:

```sh
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test
pnpm build
```

In `backend/`:

```sh
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test
pnpm build
```

The backend tests need PostgreSQL on PATH (see `backend/README.md`). If they cannot run here, say so instead of skipping them silently.

The Playwright tests (`pnpm e2e` in `frontend/`) are the only checks that CI does not run, so they must be run locally before every commit and pull request. They need the local database to be running with the book dataset, and take a few minutes. Run them if you can. Otherwise, remind the team member to run them, every time and for every kind of change, and ask for the result before you call the changes ready.

## 2. Check what the tools cannot check

Look at `git diff main...HEAD` and the uncommitted changes, and compare them with CONTRIBUTING.md:

- Exports are at the end of the file (generated resolver files and route files are exceptions).
- Components and helper functions inside them use the `function` syntax.
- New components are in the right folder: `components/Name/Name.tsx`, or `components/pageName/Name/Name.tsx` when used on one page.
- No `*.generated.*` file was edited by hand. If a `schema.graphql` or a `gql` document changed, codegen was run in `backend/` and then `frontend/`.
- Raw SQL is in UPPERCASE.
- Every new `<div>` and `<span>` in our own components has a comment that says why it is needed (docs/accessibility.md).
- No leftover `console.log`, commented-out code or placeholder comments from code generators.

Then run the `docs-check` skill, or do the same check by hand.

## 3. Report

Answer with:

- a table of the commands and whether each passed
- anything from step 2 that needs to be fixed
- whether the E2E tests were run, and by whom. If they were not, say that this must happen before the commit
- anything else that was not verified
- suggested commits that follow Conventional Commits, split by what they change (for example backend, frontend, docs)
- a reminder that the pull request needs a description, an assignee, the issue and milestone, and a note about what the AI wrote
