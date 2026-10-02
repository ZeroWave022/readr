# Specification

## Data

- **Source:** Books from [Open Library](https://openlibrary.org/developers).
  We will import a selection of books into our own database, so that search,
  filtering and sorting happen on our server. Cover images are still loaded
  from Open Library, because storing them would quickly fill the 10 GB of
  storage on our VM. We only store each book's cover ID.
- **Fields per book:** title, authors, first publish year, subjects, language,
  cover ID, average rating and description.

## Design

![Search page](app/assets//images/book_grid.png)
![Book details page](app/assets/images/book_details.png)
Add the book_details png when it arrives at the following path ^

- The search page with the grid works well, so we only plan to polish it.
- The book details page will be redesigned. Reviews will be shown and written
  here.
- We will add a separate page that lists the user's favorite books.

## User interaction

- **Search** on title and author. The search is case-insensitive and debounced,
  so we don't send a request on every keystroke.
- **Filter** on author, subject, place, person, publisher, language.
- **Sort** by rating.
- **Pagination** through the results, a **details page** for each book, and
  previous/next buttons to browse between books.
- **User-generated data**, stored in our database:
  - **Favorites**, shown on their own page.
  - **Reviews** with a star rating and an optional text.
- **Login:** if time allows, we will add Google login.
