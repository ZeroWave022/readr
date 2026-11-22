# Sustainability <!-- omit in toc -->

- [What we do well](#what-we-do-well)
- [Limitations and future work](#limitations-and-future-work)
- [Lighthouse](#lighthouse)

## What we do well

- **Only fetch what is needed.** Search only returns 12 books for each page (`BOOK_PAGE_LIMIT`), and filtering, sorting and counting happen in the database, not in the client. This is because we only want to fetch what is necessary, avoid having the client fetch the whole dataset, and keep the heavy operations out of the client as well.
- **Fewer requests when searching.** When searching, we have a 500 ms debounce (`SEARCH_DEBOUNCE_MS`), which waits until the user has stopped typing for 500 ms before actually sending the request.
- **Small responses from GraphQL.** The book cards only fetch what is actually being displayed: `id`, `title`, `author`, `publishDate`, `coverImgUrl` and `rating`, and not the description and other heavy fields.
- **No unnecessary queries.** Queries are skipped when their result is not needed (with Apollo's `skip` option and `skipToken`), for example the favorites of a user who is not logged in.
- **Cache.** Apollo uses the cache before the network for the filter lists, so genres, languages and formats are only fetched once per page load. We chose this because the lists only change when the dataset changes.
- **Covers are not stored on the server.** As mentioned in the [specification documentation](/docs/specifications.md), we only store the URL of each cover image. This was mainly done because of the limited storage on the VM, but it also means we don't keep a second copy of tens of thousands of images that are already hosted on Goodreads' image servers. The downside is that we can't control the size of the images, see [Limitations and future work](#limitations-and-future-work).

## Limitations and future work

This section is meant as an overview of potential improvements with regard to sustainability, and also shows that we are aware of the downsides of our implementation. The table has a column for the status at delivery 3, and the same table will be used to show what work has been done from delivery 3 to 4. More items can be added after delivery 3, and will be written inside the same table, with "Added after delivery 3" mark.

| Limitation                                                                                                                                                                                           | Possible improvement                                                                                                                                                                 | Delivery 3 | Delivery 4                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cover images are loaded when the page renders, also those outside the screen, and have no fixed width or height.                                                                                     | Add `loading="lazy"` and set `width`/`height` on the `<img>` in `BookCover.tsx`, so off-screen images load only when needed and the layout doesn't shift.                            | Not done   | Done. Covers use `loading="lazy"`, except on the book page where the cover is visible right away. The cover box already has a fixed aspect ratio, so no `width`/`height` is needed to avoid layout shift.                                                                             |
| We use the cover URLs from the dataset as they are, which may be larger images than the size we display them at.                                                                                     | Measure the image sizes, and use a smaller image variant if the image host offers one.                                                                                               | Not done   | Won't do. Different covers are available from Goodreads through guesses regarding the correct URL, but the API is undocumented and may change at any time. This means our code loading images could stop working at any time, so we prefer to use URLs we know are working correctly. |
| The app loads two font families: Inter (self-hosted with `@fontsource`) and Open Sans (from Google Fonts).                                                                                           | Use one font family and host it ourselves, which removes an external request and one set of font files.                                                                              | Not done   | Done. Open Sans was not used anywhere, so we removed it.                                                                                                                                                                                                                              |
| Apollo caches the lists of genres, languages and formats in each browser, but the backend computes them again with a `GROUP BY` over the whole `books` table every time a browser without them asks. | Cache the lists in the backend, so they are computed once and shared between all users. They only change when the dataset changes.                                                   | Not done   | Done. The backend computes each list once and keeps it in memory until the server restarts. The server must also be restarted if we ever change the book dataset.                                                                                                                     |
| Added after delivery 3: Apache sent our own JS, CSS and font files without cache headers, so browsers asked for them again on every visit.                                                           | Let browsers keep the files in `assets/` for a year, since their names change whenever their content changes. See the [deployment documentation](/docs/deployment.md#apache-config). | -          | Done                                                                                                                                                                                                                                                                                  |

## Lighthouse

We ran Lighthouse 13 on every page before delivery 4 with the help of Claude, with the default mobile settings (a mid-range phone on a slow 4G connection). We ran it on a production build served locally, with a mocked API that returns data in the same shape as ours. The results after the fixes above:

| Page     | Performance | Accessibility | Best practices | SEO |
| -------- | ----------- | ------------- | -------------- | --- |
| Home     | 79          | 100           | 100            | 100 |
| Book     | 82          | 100           | 100            | 91  |
| Log in   | 89          | 100           | 100            | 90  |
| Sign up  | 89          | 100           | 100            | 90  |
| Profile  | 79          | 100           | 100            | 91  |
| Settings | 88          | 100           | 100            | 90  |

- Lazy loading the covers reduced the home page from 670 KiB to 544 KiB on a phone, and accessibility went from 96 to 100 on three pages after we fixed the contrast of the breadcrumb links.
- Performance is mainly held back by the time until the first cover is shown (around 4 to 5 seconds on the simulated slow phone). As a single-page app, the browser has to load the JavaScript before it can ask the API for the books, and only then load the covers. Rendering the pages on the server would fix this, but that is a much larger change.
- The pages other than the home page are missing a meta description, which is why SEO is around 90.
