# Readr - infrastructure

Readr is a full-stack application using modern technologies, allowing users to interact with books, save them as favorites, rate them (soon) and write reviews (soon).

## Overview

The diagram gives a general overview of how the parts of Readr talk to each other when it runs on our VM. It is meant to give an understanding of the setup, and doesn't follow a formal notation such as UML or C4, and was created with AI

```mermaid
flowchart TB
    browser["User's browser<br/>React app with React Router and Apollo Client"]

    subgraph vm["VM: it2810-37.idi.ntnu.no"]
        apache["Apache HTTP Server<br/>static frontend files in /var/www/html/project2"]
        apollo["Apollo Server<br/>GraphQL API at :3001/"]
        auth["better-auth<br/>auth API at :3001/api/auth"]
        db[("PostgreSQL 18<br/>backend/db-data<br/>127.0.0.1:5433")]
    end

    subgraph external["External services"]
        oauth["GitHub and Discord"]
        covers["Goodreads image servers"]
        fonts["Google Fonts"]
    end

    browser -- "HTML, JS and CSS" --> apache
    browser -- "GraphQL queries" --> apollo
    browser -- "login and sessions" --> auth
    apollo -- "SQL with Drizzle ORM" --> db
    auth -- "users and sessions" --> db
    auth -- "exchange OAuth code" --> oauth
    browser -- "OAuth login" --> oauth
    browser -- "cover images" --> covers
    browser -- "font files" --> fonts
```

- **Apache** only serves the built frontend files. React Router runs in the browser, since we don't use server-side rendering, and `FallbackResource` makes Apache return `index.html` for routes like `/project2/book/5`.
- **The backend** runs in pm2 on port 3001. The same Express server handles GraphQL requests at `/` and authentication at `/api/auth`, and only accepts requests from the frontend's address (CORS).
- **PostgreSQL** runs from the project folder (`backend/db-data`) and only listens on `127.0.0.1`, so it can't be reached from outside the VM.
- **Cover images and fonts** are loaded by the browser directly from Goodreads and Google Fonts, not through our VM.

## Common technologies

These are used in both the frontend and backend:

- [better-auth](https://better-auth.com/) (v1)
  - An authentication framework which allows us to easily create user accounts, manage signups and logins, and add OAuth support using platforms like GitHub or Discord
- [ESLint](https://eslint.org/) (v10)
  - A static analysis tool (linter) to check for issues in the code, before they turn into real bugs in production
- [Prettier](https://prettier.io/) (v3)
  - Code formatting tool that makes all members adhere to shared code formatting
- [GraphQL Codegen](https://the-guild.dev/graphql/codegen) (v7)
  - This is a great utility that generates useful TypeScript types for our GraphQL queries and their response formats
- [TypeScript](https://www.typescriptlang.org/) (v6 for the frontend, v7 for the backend)
  - The strongly-typed programming language, building upon JavaScript, allowing more predictable code and extensive tooling in IDEs and other tools

## Frontend

The frontend is built using the following frameworks and libraries:

- [React Router](https://reactrouter.com/) (v8)
  - Responsible for the multi-page setup, routing, navigation and rendering loading states
- [Apollo Client](https://www.apollographql.com/docs/react) (v4)
  - Responsible for fetching data from our Apollo Server GraphQL backend, caching and states
- [Base UI](https://base-ui.com/) (v1)
  - Unstyled UI components that make up the base for shadcn components. These are accessible and they can be adjusted and styled to our needs
- [shadcn/ui](https://ui.shadcn.com/) (v4)
  - UI components that use Base UI and allow for extensive customization. The code lives in our repo ([/frontend/app/components/ui](../frontend/app/components/ui/)) and can be adjusted exactly how we need
- [Simple Icons](https://simpleicons.org/), using the [@icons-pack/react-simple-icons](https://www.npmjs.com/package/@icons-pack/react-simple-icons) NPM package (v13)
  - This icon pack provides logos for many brands. We use these logos for GitHub and Discord OAuth logins
- [Tailwind CSS](https://tailwindcss.com/) (v4)
  - A huge library of CSS classes that set styles that are often used. This enables us to completely replace CSS module files (such as `ComponentName.module.css`)
- [zod](https://zod.dev/) (v4)
  - A validation library with excellent TypeScript support
- [TanStack Form](https://tanstack.com/form/latest) (v1)
  - A form library that manages state, submitting, validation, all while being strictly type-checked
- [testing-library](https://testing-library.com/)
  - A collection of testing utilities for UI tests
- [Vitest](https://vitest.dev/) (v5)
  - A testing framework for Vite
- [Vite](https://vite.dev/) (v8)
  - The build tool for our application

## Backend

The backend is built using the following frameworks and libraries:

- [Apollo Server](https://www.apollographql.com/docs/apollo-server) (v5)
  - The GraphQL server that processes queries and uses Drizzle ORM to talk to our PostgreSQL database
- [DataLoader](https://github.com/graphql/dataloader) (v2)
  - A utility to batch and cache data requests to process them faster, more efficiently and using less computing power. Prevents N+1 requests problems: For example, if you need some additional information for every book, using a `DataLoader` we can reduce the amount of requests in total from N+1 to 2. For a real example, see [backend/src/schema/books/resolvers/Book.ts](../backend/src/schema/books/resolvers/Book.ts)
- [Drizzle ORM](https://orm.drizzle.team/) (v1.0.0-rc)
  - A strictly type checked Object Relational Mapper (ORM) for SQL databases such as PostgreSQL. We use it to define tables, the relations between them and for queries and modifications
  - Please note that we are using a release candidate. This is a version that is out of beta, but it's not a full release yet
- [Express.js](https://expressjs.com/) (v5)
  - A small web framework for Node.js. This is the framework that receives the API requests that contain the GraphQL requests
- [PostgreSQL](https://www.postgresql.org/) (v18)
  - A widely used relational SQL database. Works perfectly for our use case and integrates well with Drizzle ORM

## An Example: The Journey from Start to Finish

In order to illustrate the usage of almost all frameworks and libraries in our project, we will describe a simple use case - logging in and moving to the homepage - and what happens behind the scenes.

Take a deep breath - this is going to be quite the journey, but don't worry, we'll explain every step along the way!

- The user opens their browser and navigates to our [login page](http://it2810-37.idi.ntnu.no/login)
- The React Router frontend receives the user's request
  - It notices the user is at the `/login` path, so the login page is shown
- A request to `better-auth` client is performed, asking whether the user is logged in already
- If the user is logged in already, we redirect them to the homepage instead
  - Let's assume the user is not logged in
- TanStack Form initializes the form and the React components are rendered
- The user proceeds to write their email and password in the fields
  - All this time, TanStack Form dynamically updates the state and keeps it synced across all form elements
- The user proceeds to click "Log in"
- TanStack Form receives the form submission and asks `zod` to perform validation
  - This makes sure the user's input is as expected
- Assuming everything is okay, the `better-auth` client sends a request to our backend with a request to log in
- The Express.js backend receives the request and forwards it to the `better-auth` server instance
- `better-auth` contacts our database, checks if the email and password combination is correct and returns necessary data to login (session cookie and other metadata)
- The `better-auth` client receives the response and the browser saves the session cookie
- We use our `Toast` component, based on Base UI, to show a notification to the user: "Welcome, \[name\]!"
- React Router redirects the user to the homepage

Now, we need to show the contents of the homepage!

- React Router notices the user is at the path `/` and starts rendering the React components
  - Oops! We do not have any books to show yet...
  - So, we proceed to load the books
- The Apollo Client sends a request to our backend, asking for one page full of books
- Again, the Express.js backend receives the request, but this time it is forwarded to the Apollo Server instead
- Apollo Server receives the API request and it processes the GraphQL query
- The data is fetched from our PostgreSQL database, using Drizzle ORM for the communication
- We may need some additional information for every single book, e.g. the genres they belong to. In order to avoid issues with N+1 queries, we use a `DataLoader`
- Having now processed the request, Apollo Server returns the response and Express.js sends it back to the frontend
- The Apollo Client, having now received the response, updates its state
- We proceed to show the books, including their covers and related information

Congratulations, you've made it!
That's approximately how the project works - all the way from logging in, to showing books on the homepage.

## Deployment setup

We have been provided with a virtual machine running Ubuntu 26.04 LTS.
The VM has been set up with the [Apache HTTP Server](https://httpd.apache.org/), PostgreSQL and the project runs using [pm2](https://pm2.keymetrics.io/).

For further details on replicating the deployment, please see the [Deployment documentation](./deployment.md).
