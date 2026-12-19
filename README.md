# Readr

This project was created as part of the course [IT2810 Web Development](https://www.ntnu.edu/studies/courses/IT2810) at the [Norwegian University of Science and Technology (NTNU)](https://www.ntnu.edu/).

The course consists of two projects:

- Project 1: A basic React web app in order to learn the basics. Uses open APIs for data
- Project 2: A bigger React web app. Uses its own database for CRUD operations, and multiple other technologies

This repo is project 2. The README content below is the original that was delivered.
The deployment link is invalid, and this project is not deployed anywhere as of the time of writing.

---

# IT2810 Gruppe 37: Readr (Prosjekt 2)

Repository for team IT2810-H26-T37 in IT2810-H26.

Check out our project:

- [Readr](http://it2810-37.idi.ntnu.no/project2/)
- [Apollo Server backend](http://it2810-37.idi.ntnu.no:3001), where you can run queries directly

## What is Readr?

Readr is a book discovery application that makes it easy to explore a large collection of books and keep track of the ones that interest you.
Visitors can browse the whole catalogue, search for a title or author, and narrow the results down to match their preferences.
Readr brings book information, ratings and reviews, and personal favorites together in one place.

Anyone can discover books without signing in. Registered users can also save favorites, write reviews and keep a personal profile.

### What the application offers

- **Discover books:**
  The home page shows top-rated books, popular genres and statistics about the catalogue, and the "Surprise me" button opens a random book. Logged-in users with favorites also get recommendations based on their favorite genres.
- **Search and refine results:**
  The books page has a search field for titles and authors. Users can filter by genre, language, format, minimum number of ratings and page count, and sort the results. When a search is active, the filters only show options that are relevant to it. The filters are shown in a sidebar next to the results on desktop, and in a menu that slides in from the side on smaller screens. The results are split into pages of 12 books, with page numbers at the bottom to move between them. If a search has a small typo, Readr suggests books with similar titles.
- **Explore a book:**
  Open a book to see its description, details and reviews.
- **Create an account:**
  Register with email and password, or sign in with GitHub or Discord.
- **Save favorites:**
  Logged-in users can build a personal collection of books. Their profile shows these favorites and the genres they favorite the most.
- **Share opinions:**
  Logged-in users can rate and review a book, update their review, or remove it.
- **Use the application comfortably:**
  Readr supports keyboard use, responsive layouts, light and dark themes, and accessible feedback.

You can read more about what Readr does and see a checklist against the project description in the [specification](./docs/specifications.md).

We provide an example user that anyone can use. This is also helpful for evaluators when reviewing the project.
Just use the "Login as example user" button on the login screen. You can also take a look at the credentials below if you want to log in manually.

<details>

<summary>Example user credentials</summary>

Email: `user@example.com`

Password: `msQBPuJzExgnWGwT`

</details>

## Getting started

In order to get started with the project, check the READMEs for the respective part of the project:

- [Frontend README.md](./frontend/README.md)
- [Backend README.md](./backend/README.md)

## Contributing to the project

Check out [CONTRIBUTING.md](./CONTRIBUTING.md) for further details regarding code style, standards regarding git usage, commits, issues, pull requests and more.

## Other documentation

- [Specification](./docs/specifications.md)
  - What Readr does and a checklist against the project description
- [Project choices and reasoning](./docs/choices-and-reasoning.md)
  - Tech stack and tool choices, discussions and reasoning behind the decisions
- [Infrastructure](./docs/infrastructure.md)
  - Describes our infrastructure and how it works in practice
- [Deployment](./docs/deployment.md)
  - How the app is deployed on the provided VM
- [Sustainability](./docs/sustainability.md)
  - More about how we've kept sustainability in mind when developing the application
- [Accessibility](./docs/accessibility.md)
  - What steps we've taken to make the app accessible to everyone
- [AI documentation](./docs/ai-documentation.md)
  - How AI was used during development
- [AGENTS.md](./AGENTS.md)
  - Instructions for AI agents working in this repository, with [CLAUDE.md](./CLAUDE.md) and [.claude](./.claude/) for Claude Code
