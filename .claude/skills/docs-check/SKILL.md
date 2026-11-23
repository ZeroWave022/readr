---
name: docs-check
description: Check the current code changes against the project documentation in both directions - that the code follows what the docs require, and that the docs still describe the code. Use after implementing a change and before a pull request.
---

Our documentation is delivered and graded together with the code, so a statement in it that is no longer true is a bug. Check the current changes (`git diff main...HEAD` plus uncommitted changes) against the documentation in both directions.

## 1. Does the code follow the documentation?

Read the files that apply to the change. Read them now, also if you read them earlier in the session.

| The change touches...              | Check against                                         |
| ---------------------------------- | ----------------------------------------------------- |
| any code                           | `CONTRIBUTING.md`                                     |
| markup, components, styling        | `docs/accessibility.md`                               |
| queries, requests, caching, assets | `docs/sustainability.md`                              |
| search, filters, sorting, paging   | `docs/choices-and-reasoning.md`                       |
| frontend tests or mocks            | `frontend/README.md` ("What is tested" and "Mocking") |
| the API, the database or API tests | `backend/README.md`                                   |
| anything done by an AI agent       | `docs/ai-documentation.md`                            |

## 2. Does the documentation still describe the code?

For every behavior that changed, search the documentation for statements about it. Search for the names of the things that changed (components, hooks, queries, commands) and for the concept itself, in `docs/`, the three READMEs and `CONTRIBUTING.md`.

Look especially for:

- sentences that say something is fetched once, cached, never done or always done
- lists of what is tested, which filters exist, which fields are fetched
- the "Limitations/Future work" tables in `docs/accessibility.md` and `docs/sustainability.md`
- `docs/specifications.md` together with "Changes/not implemented yet from our specification" in `docs/choices-and-reasoning.md`

A larger choice that someone could question (why this and not the obvious alternative) can get a short section in `docs/choices-and-reasoning.md`: what we chose, why, and what we considered instead. Not every change belongs there. For a small or obvious change, a comment in the code is enough, so suggest the section and let the team member decide instead of writing it.

## 3. Report

List each mismatch with the file, the sentence and what is wrong. Fix clear mismatches in the documentation, in the same plain style as the text around them, and say what you changed. Ask before changing code to fit the documentation when the fix is not obvious. End by saying which files you read, so the team member knows what the check covered.
