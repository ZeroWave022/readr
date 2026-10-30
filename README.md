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

Some parts of the stack were given by the course: React with TypeScript and Vite, a GraphQL backend, and our own database running directly on the VM without Docker. The choices below are the ones we made ourselves. Our original plan is in the [specification](docs/specifications.md), and where we ended up differently, it's described at the end of this section.

### PostgreSQL as the database

Our data is relational: books belong to many genres, and users have favorites that point to books. PostgreSQL handles this well with foreign keys and joins, and supports case-insensitive search with `ILIKE`.

### Drizzle ORM and migrations

We define the database schema in TypeScript with Drizzle, which gives us type-checked queries in the resolvers. [Martin, could you elaborate on the desicion between Drizzle and Prisma]

### GraphQL Codegen

We generate TypeScript types from our GraphQL schema for both the backend resolvers and the frontend queries. If the schema changes, type errors show us every place that needs to be updated.

### better-auth for user accounts

better-auth stores users and sessions in our own PostgreSQL database through its Drizzle adapter, and gives us email/password login as well as GitHub and Discord login with little code. We added user accounts because favorites (and later reviews) are user-generated data that should be stored on our server. Our first version stored favorites in `localStorage`, which meant they only existed in one browser. With accounts, the data belongs to a user and follows them across devices.

### The URL holds the search state

The search text, filters, sorting and page number are stored in the URL (`?q=…&genres=…&sort=…&page=…`) instead of in component state. This means a search can be shared as a link, survives a page reload, and the browser's back button works as expected. Together with Apollo Client's cache for data from the server, this covers our need for state management without a separate global store.

### Pagination with page numbers

Search results are fetched 12 at a time with `limit` and `offset`, together with the total number of matches (`totalCount`). Filtering, sorting and counting happen in the database, so the client never loads more than one page, no matter how large the dataset is. This lets us show page numbers and the number of results, and any page can be opened directly from the URL (`?page=40`), for example from a shared link.

We chose offset pagination based on how we expect the app to be used. Most users look at the first few pages of results, and change their search or filters if they don't find what they are looking for. The cost of `offset` only grows with how far out you go: to show page 600, the database has to step past all the rows on the pages before it. Since browsing that deep is very rare, we think page numbers are worth more to our users than what we would gain from keyset (cursor) pagination, which keeps every page equally fast but only lets you move to the next or previous page. The pagination in the interface shows the first and last page and the pages around the current one, so an arbitrary page can only be opened from the URL. With page numbers, the URL stays short and readable, and we can show which page you are on out of how many.

As the dataset grows, keeping the first pages fast depends on database indexes on the columns we sort and filter by (planned in #77), and the total count could be capped or estimated instead of counting every match.

### Books without ratings are stored as NULL

The dataset uses a rating of 0.0 for books nobody has rated. We store these as `NULL` instead, so they aren't treated as the worst-rated books, and they are placed last when sorting by rating.

### Selecting several genres shows books in any of them

When several genres are selected, we show books that belong to at least one of them (OR), not all of them (AND). This is because it widens the search instead of quickly ending up with no results.

### UI components: shadcn/ui on top of Base UI

Base UI provides accessible components (keyboard navigation, focus handling and ARIA attributes), and shadcn/ui gives us styled versions whose code lives in our repository, so we can adjust them to our needs. We use Tailwind CSS for styling, which replaced our CSS module files.

### Changes from our specification

- **Filters:** We filter on genres, language, book format and number of pages. The specification also mentioned author, publisher, place and person, which we have not implemented yet.
- **Login:** Instead of Google login, we support email/password and GitHub and Discord login. Google was rejected since it required https connection, which we do not provide.
- **Reviews:** Reviews with a star rating are planned for the next delivery.

## Infrastructure

For a full walkthrough of the project's infrastructure and an example of how it's used in practice, please see our [Infrastructure documentation](./docs/infrastructure.md).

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

## Deployment

For more details on deploying the solution on a VM, see the [deployment documentation](/docs/deployment.md).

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
