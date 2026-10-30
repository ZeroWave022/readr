# Sustainability

## What we do well

- **Only fetch what is needed.** Search only returns 12 books for each page (`SEARCH_LIMIT`), and filtering, sorting and counting happen in the database, not in the client. This is because we only want to fetch what is necessary, avoid having the client fetch the whole dataset, and keep the heavy operations out of the client as well.

- **Fewer requests when searching.** When searching, we have a 500 ms debounce (`SEARCH_DEBOUNCE_MS`), which waits until the user has stopped typing for 500 ms before actually sending the request.

- **Small responses from GraphQL.** The book cards only fetch what is actually being displayed: `id`, `title`, `author`, `publishDate`, `coverImgUrl` and `rating`, and not the description and other heavy fields.

- **No unnecessary queries.** Queries are skipped when their result is not needed (with Apollo's `skip` option and `skipToken`), for example the favorites of a user who is not logged in.

- **Cache.** Apollo uses the cache before the network for the filter lists, so genres, languages and formats are only fetched once per page load. We chose this because the lists only change when the dataset changes.

- **Covers are not stored on the server.** As mentioned in the [specification documentation](/docs/specifications.md), we only store the URL of each cover image. This was mainly done because of the limited storage on the VM, but it also means we don't keep a second copy of tens of thousands of images that are already hosted on Goodreads' image servers. The downside is that we can't control the size of the images, see [Limitations/Future work](#limitationsfuture-work).

## Limitations/Future work

This section is meant as an overview of potential improvements with regard to sustainability, and also shows that we are aware of the downsides of our implementation. The table has a column for the status at delivery 3, and the same table will be used to show what work has been done from delivery 3 to 4. More items can be added after delivery 3, and will be written inside the same table, with "Added after delivery 3" mark.

| Limitation                                                                                                                                                                                           | Possible improvement                                                                                                                                      | Delivery 3 | Delivery 4 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| Cover images are loaded when the page renders, also those outside the screen, and have no fixed width or height.                                                                                     | Add `loading="lazy"` and set `width`/`height` on the `<img>` in `BookCover.tsx`, so off-screen images load only when needed and the layout doesn't shift. | Not done   |            |
| We use the cover URLs from the dataset as they are, which may be larger images than the size we display them at.                                                                                     | Measure the image sizes, and use a smaller image variant if the image host offers one.                                                                    | Not done   |            |
| The app loads two font families: Inter (self-hosted with `@fontsource`) and Open Sans (from Google Fonts).                                                                                           | Use one font family and host it ourselves, which removes an external request and one set of font files.                                                   | Not done   |            |
| Apollo caches the lists of genres, languages and formats in each browser, but the backend computes them again with a `GROUP BY` over the whole `books` table every time a browser without them asks. | Cache the lists in the backend, so they are computed once and shared between all users. They only change when the dataset changes.                        | Not done   |            |
