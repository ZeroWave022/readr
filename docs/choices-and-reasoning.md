# Project choices and reasoning <!-- omit in toc -->

- [Overview](#overview)
- [PostgreSQL as the database](#postgresql-as-the-database)
- [Drizzle ORM](#drizzle-orm)
  - [Drizzle vs Prisma](#drizzle-vs-prisma)
- [GraphQL Codegen](#graphql-codegen)
- [Authentication (better-auth)](#authentication-better-auth)
- [Search state in the URL](#search-state-in-the-url)
- [Pagination](#pagination)
- [Missing ratings](#missing-ratings)
- [Sorting](#sorting)
  - [Rating sort filter](#rating-sort-filter)
  - [No author sorting](#no-author-sorting)
- [Suggest similar titles](#suggest-similar-titles)
- [Genre selection](#genre-selection)
- [UI components: shadcn/ui on top of Base UI](#ui-components-shadcnui-on-top-of-base-ui)
- [Filter design](#filter-design)
- [Only relevant filter options](#only-relevant-filter-options)
- [E2E testing](#e2e-testing)
- [Specification changes](#specification-changes)
  - [Original plan](#original-plan)
  - [Changes from the original plan](#changes-from-the-original-plan)

## Overview

Some parts of the stack were given by the course: React with TypeScript and Vite, a GraphQL backend, and our own database running directly on the VM without Docker. The choices below are the ones we made ourselves.

## PostgreSQL as the database

Our data can be modeled using relations: books belong to many genres, and users have favorites that point to books. PostgreSQL handles this well with foreign keys and joins, and supports case-insensitive search with `ILIKE`. It is also one of the most used databases in real production applications, comfortably handling hundreds of thousands to millions of records (i.e. SQL rows in the tables).

## Drizzle ORM

We define the database schema in TypeScript with [Drizzle](https://orm.drizzle.team/), which gives us type-checked queries in the resolvers in the Apollo Server backend.

### Drizzle vs Prisma

Drizzle ORM is not yet fully released - v1 is a release candidate. Therefore, some changes could still happen, but they are less likely compared to a beta version.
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

## Authentication (better-auth)

better-auth stores users and sessions in our own PostgreSQL database through its Drizzle adapter, and gives us email/password login as well as GitHub and Discord login with little code. We added user accounts because favorites (and later reviews) are user-generated data that should be stored on our server. Our first version stored favorites in `localStorage`, which meant they only existed in one browser. With accounts, the data belongs to a user and follows them across devices.

## Search state in the URL

The search text, filters, sorting and page number are stored in the URL (`?q=...&genres=...&sort=...&page=...`) instead of in component state. This means a search can be shared as a link, survives a page reload, and the browser's back button works as expected. Together with Apollo Client's cache for data from the server, this covers our need for state management without a separate global store.

## Pagination

Search results are fetched 12 at a time with `limit` and `offset`, together with the total number of matches (`totalCount`). Filtering, sorting and counting happen in the database, so the client never loads more than one page, no matter how large the dataset is. This lets us show page numbers and the number of results, and any page can be opened directly from the URL (`?page=40`), for example from a shared link.

We chose offset pagination based on how we expect the app to be used. Most users look at the first few pages of results, and change their search or filters if they don't find what they are looking for. The cost of `offset` only grows with how far out you go: to show page 600, the database has to step past all the rows on the pages before it. Since browsing that deep is very rare, we think page numbers are worth more to our users than what we would gain from keyset (cursor) pagination, which keeps every page equally fast but only lets you move to the next or previous page. The pagination in the interface shows the first and last page and the pages around the current one, so an arbitrary page can only be opened from the URL. With page numbers, the URL stays short and readable, and we can show which page you are on out of how many.

Keeping the first pages fast depends on database indexes. We have added indexes on the columns we sort by (number of ratings, rating, title, pages and publish year), on the language and book format filters, and trigram indexes for the search on title and author (see `backend/src/db/schema/books.ts`). If the dataset grows much larger, the total count could be capped or estimated instead of counting every match.

## Missing ratings

The dataset uses a rating of 0.0 for books nobody has rated. We store these as `NULL` instead, so they aren't treated as the worst-rated books, and they are placed last when sorting by rating.

## Sorting

The search results can be sorted by relevance (the default), rating, title, publish date and number of pages.

Relevance shows the books with the most ratings first, so well-known books come before books that few people have rated. When a search has no exact matches and we show books with similar titles or authors instead, the closest match comes first.

### Rating sort filter

When the user chooses "Rating: high to low", we also add the filter "10,000+ ratings", unless the user has already chosen a minimum number of ratings. A toast tells the user that the filter was added, and that it can be changed in the filters.

Without a minimum, this sort order is not very useful. More than 800 books in our dataset have a rating of 5.0, and the one with the most ratings has only 36, so about the first 70 pages would be books that almost nobody has rated. A single 5-star review from one of our users on a book without ratings would also place it among them. With the minimum, about 12,600 of our roughly 52,000 books are left, and it is the same limit as we use for the top-rated books on the home page.

We discussed whether a filter that is chosen for the user is more annoying than useful (#117). We kept it because it is easy to notice and easy to remove: the toast explains it, the filter button shows how many filters are active, and the minimum can be set back to "Any". We also never replace a minimum that the user has chosen. The filter stays when the user switches to another sort order, since filters and sorting are independent everywhere else.

### No author sorting

We do not offer sorting by author (#100). The author field in the dataset is free text and can hold several names, like "Author One, Author Two". We have no guarantee that the authors of a book are always listed in the same order, or whether a name is written as "First Last" or "Last, First", so sorting on this field would often give an order that looks random. Authors can be found with the search field instead, which searches both titles and authors.

## Suggest similar titles

When a search has no results, we look for books with a title or author that is similar to the search text, and show those with a text that explains why. This helps with typos: "Lord fo the rings" finds The Lord of the Rings. If nothing is similar, or the user has only used filters, we show that no books were found, with a hint to check the spelling and a button that resets the filters when some are active.

We used to fall back to top-rated books when nothing was similar. Our lecturer pointed out that these are not what the user searched for, so showing them is more confusing than helpful (#159). A search for a book we don't have should say so clearly.

Similar titles are found with the `pg_trgm` extension in PostgreSQL, which compares the search text with the titles and authors and gives a similarity between 0 and 1. We use the default threshold of 0.6. We measured some searches against the whole dataset:

| Search              | Similarity to "The Lord of the Rings" | Similar books found |
| ------------------- | ------------------------------------- | ------------------- |
| `lord of the rngs`  | 0.76                                  | 23                  |
| `Lord fo the rings` | 0.71                                  | 6                   |
| `Lord fo thy rngs`  | 0.40                                  | 0                   |
| `tolkein`           | 0.50                                  | 0                   |

So the suggestions help with one typo in a longer search, but not with several typos or a typo in a short word. A lower threshold would catch more typos, but it also risks showing "similar" books for searches that have nothing to do with them, which is what we wanted to get rid of. We have kept the default, and a typo that is not caught gets the hint to check the spelling instead.

## Genre selection

When several genres are selected, we show books that belong to at least one of them (OR), not all of them (AND). This is because it widens the search instead of quickly ending up with no results.

## UI components: shadcn/ui on top of Base UI

Base UI provides accessible components (keyboard navigation, focus handling and ARIA attributes), and shadcn/ui gives us styled versions whose code lives in our repository, so we can adjust them to our needs. We use Tailwind CSS for styling, which replaced our CSS module files.

## Filter design

The filters were first placed in a popover, with several of the filters being dropdowns inside it. This meant opening one menu right on top of another which was awkward to use and harder for keyboard and screen reader users to navigate. We tried a drawer which reduced the problem, but the dropdowns still opened inside it, so the double layer remained for both mobile and desktop users.

The filters are now always visible in a panel on the left side of the books on desktop, so there is no menu to open and no dropdown on top of another menu. On smaller screens, the same filters are shown in a sheet that slides in from the side. We chose a sheet over a drawer because it is a more natural fit for a menu coming in from the side, and because swipe-to-close is not needed and could close the menu by accident while the user is still choosing filters.

## Only relevant filter options

The genre, language and book format filters only show the options that give books for the current search and the other filters, with the number of books for each option (#158). This was suggested by our lecturer, and is what most web shops do: after searching for "tolkien", there is no point in choosing between 982 genres and 81 languages.

The options are counted in the database by the `bookFacets` query. It takes the same filters as `searchBooks`, and both build their SQL condition with the same function (`backend/src/schema/books/bookFilter.ts`), so the counts always agree with the search results. Some choices we made:

- **Each list ignores its own filter.** The languages are counted as if no language was chosen, so the user can still switch from French to English. Otherwise, the language list would contain French only, since all results would be in French. The same goes for genres, which are combined with OR (see above), so choosing a genre doesn't hide the others.
- **A separate query instead of a field on `searchBooks`.** The options don't depend on the page or the sort order, so Apollo Client's cache reuses them while the user browses pages or changes the sorting. Each list is counted by its own field resolver, so a query only pays for the lists it asks for.
- **Chosen options are always shown**, with 0 books if the search has none, so they can still be removed. A filter without any options is hidden, unless it is in use.
- **The page range and minimum number of ratings are unchanged**, since they are ranges and not lists of values.
- **The counts are read by screen readers** after the option's name ("Fantasy, 128 books"), using `aria-describedby`. The name of the option stays "Fantasy", so it is easy to find with a screen reader and in tests.

Without a search or filters, the counts for all books are computed once and cached, like the lists on the home page. We measured `bookFacets` on the whole dataset (52,478 books): narrow searches take a few milliseconds, and the broadest search we tried (the letter "a", which matches almost every book) about 55 ms, in the same range as `searchBooks` itself. We therefore didn't add any more caching.

## E2E testing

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

We run the tests with one worker, so only one test runs at a time (`workers: 1` in `frontend/playwright.config.ts`).
With several workers, the tests run in several browsers at the same time against the same local backend, and we got timeouts and other failures that were not caused by bugs in the app.
How many workers a machine can handle differs, so one worker gives the same results for everyone on the team. The price is that a full run takes longer.

We do not use CI for E2E tests. Our VM only has 1 CPU core available and the tests take a very long time. They also slow down our app, which is running on the same server.
Instead, we use CI for other tasks, such as linting and formatting.

## Specification changes

### Original plan

This is what we planned at the beginning of the project.

#### Data <!-- omit in toc -->

- **Source:** Books from an open-source books dataset, possibly one from [Kaggle](https://kaggle.com). We would import a selection of books into our own database, so that search, filtering and sorting happen on our server. Cover images would still be loaded from the internet, because storing them would quickly fill the 10 GB of storage on our VM. We would only store each book's cover link or ID.
- **Fields per book:** title, authors, first publish year, subjects, language, cover ID, average rating, description and possibly more if the dataset includes it.

#### User interaction <!-- omit in toc -->

- **Search** on title and author. The search is case-insensitive and debounced, so we don't send a request on every keystroke.
- **Filter** on author, subject, place, person, publisher and language.
- **Sort** by rating.
- **Pagination** through the results, a **details page** for each book, and previous/next buttons to browse between books.
- **User-generated data**, stored in our database:
  - **Favorites**, shown on their own page.
  - **Reviews** with a star rating and an optional text.
- **Login:** if time allows, we will add Google login.

### Changes from the original plan

We ended up doing some things differently from our original plan.

- **Dataset:** The plan left the dataset undecided. We chose the Comprehensive Literary Greats dataset from Kaggle.
- **Cover images:** The plan was to store a cover link or ID. We store each cover URL and load the image externally.
- **Filters:** The plan included author, subject, place, person, publisher and language. We deliver genre, language, book format, page count and a minimum number of ratings. Authors are covered by the search field, which searches both titles and authors. We did not implement filters for publisher, place and person. The dataset has columns for these, but `setting` (places) and `characters` (persons) are only filled in for 22% and 26% of the books, so filters on those two would leave out most of the books.
- **Sorting:** The plan only included sorting by rating. We added it, along with relevance, title, publication date and page count.
- **Login:** The plan was Google login if time allowed. Instead, we support email/password, GitHub and Discord login. Google was rejected because it required an HTTPS connection, which we do not provide.
- **Favorites:** The plan was a separate favorites page. Favorites are shown on the user's profile instead.
- **Reviews:** Implemented in delivery 4 as specified, with a star rating from 1 to 5 and optional text. Reviews are written and shown on the book's page, and the user's own reviews are also listed on their profile. A book's rating combines the dataset rating with the reviews from our users.
