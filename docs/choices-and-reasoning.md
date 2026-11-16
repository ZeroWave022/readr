# Readr - project choices and reasoning

Some parts of the stack were given by the course: React with TypeScript and Vite, a GraphQL backend, and our own database running directly on the VM without Docker. The choices below are the ones we made ourselves.

Our original plan is in the [specification](./specifications.md).
We ended up doing some things differently - this is described at the end of this document.

## PostgreSQL as the database

Our data can be modeled using relations: books belong to many genres, and users have favorites that point to books. PostgreSQL handles this well with foreign keys and joins, and supports case-insensitive search with `ILIKE`. It is also one of the most used databases in real production applications, comfortably handling hundreds of thousands to millions of records (i.e. SQL rows in the tables).

## Drizzle ORM and migrations

We define the database schema in TypeScript with [Drizzle](https://orm.drizzle.team/), which gives us type-checked queries in the resolvers in the Apollo Server backend.

### The (seemingly) difficult choice: Drizzle ORM vs Prisma ORM

Drizzle is not yet fully released - v1 is a release candidate. Therefore, some changes could still happen, but they are less likely compared to a beta version.
There is also another ORM that's popular in the Node.js community, namely Prisma ORM.

We have decided to go with Drizzle ORM. Let's explain why.

Prisma has been around longer and has a stable version (v7), and they are currently releasing a new version (v8).
Prisma uses its own [file to define the schema](https://www.prisma.io/docs/orm/data-modeling). This is neither TypeScript, nor any other popular programming language, but something that's been custom-made by Prisma. This adds complexity compared to defining the schema directly in TypeScript.
Furthermore, since a separate file like this is used, there is a type and code generation step - similar to the GraphQL codegen. Drizzle doesn't need this.
Drizzle also lets you write queries that are very close to raw SQL. Many of our team members have taken the [TDT4145 Data Modelling, Databases and Database Management Systems](https://www.ntnu.edu/studies/courses/TDT4145) course. With our previous knowledge of SQL, it's nice to be able to write syntax that is very similar.

A story based on real events: We initially attempted to set up the database using Prisma - thinking it's nice to use software that's been around longer.
We immediately encountered an issue with their new version (v8). There happened to be a mismatch between the newest version of the ORM and their CLI tool, which made it impossible to start a new project.
We managed to get over this obstacle. Then, we noticed the impact of the type and code generation step, which took additional time every time the schema was changed.

Given our experience with Prisma, along with the benefits of Drizzle ORM, we have decided to use Drizzle instead.
We have accepted a tool that is a little less mature in exchange for a far smoother developer experience.

We have not had any issues with Drizzle ORM - neither during setup nor while using it in the project.
We also use their migration features actively to keep our database up to date with the newest changes - and these migrations are written in SQL, which makes them extremely easy to read.
In general, Drizzle ORM has worked great for Readr.

## GraphQL Codegen

We generate TypeScript types from our GraphQL schema for both the backend resolvers and the frontend queries. If the schema changes, type errors show us every place that needs to be updated.

## better-auth for user accounts

better-auth stores users and sessions in our own PostgreSQL database through its Drizzle adapter, and gives us email/password login as well as GitHub and Discord login with little code. We added user accounts because favorites (and later reviews) are user-generated data that should be stored on our server. Our first version stored favorites in `localStorage`, which meant they only existed in one browser. With accounts, the data belongs to a user and follows them across devices.

## The URL holds the search state

The search text, filters, sorting and page number are stored in the URL (`?q=...&genres=...&sort=...&page=...`) instead of in component state. This means a search can be shared as a link, survives a page reload, and the browser's back button works as expected. Together with Apollo Client's cache for data from the server, this covers our need for state management without a separate global store.

## Pagination with page numbers

Search results are fetched 12 at a time with `limit` and `offset`, together with the total number of matches (`totalCount`). Filtering, sorting and counting happen in the database, so the client never loads more than one page, no matter how large the dataset is. This lets us show page numbers and the number of results, and any page can be opened directly from the URL (`?page=40`), for example from a shared link.

We chose offset pagination based on how we expect the app to be used. Most users look at the first few pages of results, and change their search or filters if they don't find what they are looking for. The cost of `offset` only grows with how far out you go: to show page 600, the database has to step past all the rows on the pages before it. Since browsing that deep is very rare, we think page numbers are worth more to our users than what we would gain from keyset (cursor) pagination, which keeps every page equally fast but only lets you move to the next or previous page. The pagination in the interface shows the first and last page and the pages around the current one, so an arbitrary page can only be opened from the URL. With page numbers, the URL stays short and readable, and we can show which page you are on out of how many.

As the dataset grows, keeping the first pages fast depends on database indexes on the columns we sort and filter by (planned in #77), and the total count could be capped or estimated instead of counting every match.

## Books without ratings are stored as NULL

The dataset uses a rating of 0.0 for books nobody has rated. We store these as `NULL` instead, so they aren't treated as the worst-rated books, and they are placed last when sorting by rating.

## Selecting several genres shows books in any of them

When several genres are selected, we show books that belong to at least one of them (OR), not all of them (AND). This is because it widens the search instead of quickly ending up with no results.

## UI components: shadcn/ui on top of Base UI

Base UI provides accessible components (keyboard navigation, focus handling and ARIA attributes), and shadcn/ui gives us styled versions whose code lives in our repository, so we can adjust them to our needs. We use Tailwind CSS for styling, which replaced our CSS module files.

## Design of book filters

The filters were first placed in a popover, with several of the filters being dropdowns inside it. This meant opening one menu right on top of another which was awkward to use and harder for keyboard and screen reader users to navigate. We tried a drawer which reduced the problem, but the dropdowns still opened inside it, so the double layer remained for both mobile and desktop users.

The filters are now always visible in a panel on the left side of the books on desktop, so there is no menu to open and no dropdown on top of another menu. On smaller screens, the same filters are shown in a sheet that slides in from the side. We chose a sheet over a drawer because it is a more natural fit for a menu coming in from the side, and because swipe-to-close is not needed and could close the menu by accident while the user is still choosing filters.

## Playwright E2E testing

We use [Playwright](https://playwright.dev/) to run end-to-end (E2E) tests.

We run tests on the following browsers:

- Chromium
- Firefox (Gecko)
- Safari (WebKit)
- Mobile Chrome
- Mobile Safari

These cover almost all of the browser engines that are in use, i.e. Chromium, Gecko and WebKit.
We have skipped Microsoft Edge and (branded) Google Chrome because we already test Chromium, which is the browser engine these use.
Mobile Chrome and Mobile Safari are used to test the app on mobile screens.

We do not use CI for E2E tests. Our VM only has 1 CPU core available and the tests take a very long time. They also slow down our app, which is running on the same server.
Instead, we use CI for other tasks, such as linting and formatting.

## Changes/not implemented yet from our specification

- **Filters:** We filter on genres, language, book format and number of pages. The specification also mentioned author, publisher, place and person, which we have not implemented yet.
- **Login:** Instead of Google login, we support email/password and GitHub and Discord login. Google was rejected since it required https connection, which we do not provide.
- **Reviews:** Reviews with a star rating are planned for the next delivery.
