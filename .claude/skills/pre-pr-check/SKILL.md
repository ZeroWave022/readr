---
name: pre-pr-check
description: Run the pull request checklist from CONTRIBUTING.md for the frontend and the backend, and report what passed. Use before a team member commits or opens a pull request, or when asked whether the changes are ready.
---

Check that the current changes are ready for a pull request. Do not fix anything larger than formatting without asking, and do not run any git write commands.

## 1. Run the checklist

Run every command under "Checklist beforehand" in `CONTRIBUTING.md`, for both the frontend and the backend. Read the list from the file, since it is the one place where it is kept up to date. Note whether each command passed, and keep going when one fails, so the report covers everything.

Two of them may not be possible to run here:

- The backend tests need PostgreSQL on PATH (see `backend/README.md`). If they cannot run, say so instead of skipping them silently.
- The E2E tests need the local database with the book dataset and take a few minutes. They are the only checks that CI does not run. Run them if you can. Otherwise, remind the team member to run them, every time and for every kind of change, and ask for the result before you call the changes ready.

## 2. Check what the tools cannot check

Look at `git diff main...HEAD` and the uncommitted changes, and compare them with:

- "Code style" and "Components" in `CONTRIBUTING.md`
- the rule about `<div>` and `<span>` in `docs/accessibility.md`

Also check that there is no leftover `console.log`, commented-out code or placeholder comment from a code generator.

Then run the `docs-check` skill, or do the same check by hand.

## 3. Report

Answer with:

- a table of the commands and whether each passed
- anything from step 2 that needs to be fixed
- whether the E2E tests were run, and by whom. If they were not, say that this must happen before the commit
- anything else that was not verified
- suggested commits that follow Conventional Commits, split by what they change (for example backend, frontend, docs)
- a reminder that the pull request needs a description, an assignee, the issue and milestone, and a note about what the AI wrote
