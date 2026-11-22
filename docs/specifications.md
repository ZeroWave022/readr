# Specification <!-- omit in toc -->

- [Data](#data)
- [Design](#design)
- [User interaction](#user-interaction)

## Data

- **Source:** Books from an open-source books dataset, possibly one from [Kaggle](https://kaggle.com).
  We will import a selection of books into our own database, so that search,
  filtering and sorting happens on our server. Cover images are still loaded
  from the internet, because storing them would quickly fill the 10 GB of
  storage on our VM. We only store each book's cover link or ID.
- **Fields per book:** title, authors, first publish year, subjects, language,
  cover ID, average rating, description and possibly more if the dataset includes it.

## Design

![Search page](./images/book-grid.png)
![Sketches of homepage and login](./images/sketches.png)

- The search page with the grid works well, so we only plan to polish it.
- The book details page will be redesigned. Reviews will be shown and written
  there.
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
