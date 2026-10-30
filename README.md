# IT2810 Gruppe 37: Readr (Prosjekt 2)

Repository for team IT2810-H26-T37 in IT2810-H26.

Check out our project:

- [Readr](http://it2810-37.idi.ntnu.no/project2/)
- [Apollo Server backend](http://it2810-37.idi.ntnu.no:3001), where you can run queries directly

## Getting started

In order to get started with the project, check the READMEs for the respective part of the project:

- [Frontend README.md](./frontend/README.md)
- [Backend README.md](./backend/README.md)

## Project choices and reasoning

For more information about our project choices and reasoning for these, please see the [Project choices and reasoning documentation](./docs/choices-and-reasoning.md).

## Infrastructure

For a full walkthrough of the project's infrastructure and an example of how it's used in practice, please see our [Infrastructure documentation](./docs/infrastructure.md).

## Deployment

For more details on deploying the solution on a VM, see the [deployment documentation](/docs/deployment.md).

## Sustainability

Details about how we have developed the project with sustainability in mind can be found in the [sustainability documentation](/docs/sustainability.md).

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
so, for example in [frontend/app/api/types/index.ts](frontend/app/api/types/index.ts) and
[frontend/app/root.tsx](frontend/app/root.tsx).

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
