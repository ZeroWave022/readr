# Readr - backend <!-- omit in toc -->

- [Getting started](#getting-started)
  - [Install PostgreSQL](#install-postgresql)
    - [Linux](#linux)
    - [Windows](#windows)
    - [MacOS](#macos)
  - [Set the environment variables](#set-the-environment-variables)
  - [Download the dataset](#download-the-dataset)
  - [Set up the database](#set-up-the-database)
  - [Use the database](#use-the-database)
  - [After changing the database schema](#after-changing-the-database-schema)
- [Run the backend](#run-the-backend)
- [Testing the API](#testing-the-api)
- [GraphQL types](#graphql-types)

## Getting started

This guide assumes you have set up `pnpm` and have a running frontend app.
If not, please follow the frontend guide in the [README.md for the frontend](../frontend/README.md) first.

### Install PostgreSQL

As we do not use Docker, a local installation of PostgreSQL will be required.

#### Linux

Install Postgres using your package manager:

```sh
apt install postgresql # For Debian-based distributions
dnf install postgresql-server # For Red Hat-based distributions
```

Make sure the PostgreSQL version is 18.

#### Windows

Download and install PostgreSQL from the official [download page](https://www.postgresql.org/download/).

After installation, attempt to run these commands:

```sh
postgres --version
initdb --version
```

If both succeed, you can proceed with the instructions.

Otherwise, Postgres and its utilities need to be added to your `PATH`.

If you need help, you can use [this guide](https://www.architectryan.com/2018/03/17/add-to-the-path-on-windows-10/).
The most likely path that you need to add is `C:\Program Files\PostgreSQL\18\bin`, however, if you chose a different installation folder, you need to adjust this path.

#### MacOS

The simplest way to install Postgres on MacOS is to use [homebrew](https://brew.sh/):

```sh
brew install postgresql@18
```

### Set the environment variables

Start by copying the [.env.example](./.env.example) to `.env`:

```sh
cd backend
cp .env.example .env
```

Proceed to do the following:

- Check whether the `DATABASE_URL` needs to be updated for the deployment
- Make sure the URLs for the frontend and backend are correct
- Create and insert the GitHub client ID and client secret:
  - This can be done by creating an OAuth application in [GitHub's Developer settings -> OAuth Apps](https://github.com/settings/developers)
- Create and insert the Discord client ID and client secret:
  - This can be done by creating an application in [Discord's Developer Portal](https://discord.com/developers/applications)

### Download the dataset

The book dataset is quite large (~70 MB), so we prefer to not keep it inside the Git repository.

The book dataset is available on Kaggle:
[Comprehensive Literary Greats Dataset](https://www.kaggle.com/datasets/thedevastator/comprehensive-literary-greats-dataset)

The easiest way to download it is using cURL:

```sh
curl -L -o comprehensive-literary-greats-dataset.zip https://www.kaggle.com/api/v1/datasets/download/thedevastator/comprehensive-literary-greats-dataset
```

After downloading:

- Extract the `.csv` file
- Rename it to `book-data.csv`
- Move it to [./src/db/seed](./src/db/seed/)

Now you're ready to insert the data to the database!

### Set up the database

Copy the `.env.example` file and create your own, private and gitignored version:

```sh
cd backend
cp .env.example .env
```

The default values work fine for local development.

### Use the database

When running the database and backend, please go into the backend folder using `cd backend`.

We have multiple commands defined in [package.json](./package.json) which will make our lives easier.

The command `pnpm db:setup` does multiple steps automatically:

- Deletes any previously running database using `pnpm db:delete`
- Initializes the database using `pnpm db:init`
- Starts the database using `pnpm db:start`
- Creates the SQL database itself using `pnpm db:create`
- Pushes the newest version of our SQL schema using `pnpm db:migrate`
- Seeds the database with our dataset using `pnpm db:seed`

> [!CAUTION]
> `pnpm db:setup` and `pnpm db:delete` are destructive commands!
> They delete the local database running from the `db-data` folder.

The database files will be placed in a folder named `db-data`.

You can also use the `pnpm db:studio` command in order to inspect the database live.

### After changing the database schema

Migrations are SQL files that run on the database in order to change the schema,
but keep the already existing data.
Whenever the database schema changes, a migration should be made so it can be run on the deployed database.

So, please remember to create migrations after having changed the database schema:

```sh
cd backend
pnpm db:generate --name [short_migration_name]
```

> [!NOTE]
> This should only be done after you're completely sure about the database changes.
> If you need to test changes locally, use `pnpm db:setup` to start a completely new database immediately,
> or use `pnpm db:push` to add changes to a database that is running already.

## Run the backend

Make sure the frontend is running in another terminal window or background process.

Then, after completing all of the steps outlined above, run the backend itself:

```sh
cd backend
pnpm dev # or: pnpm run dev
```

## Testing the API

The API tests in [./tests](./tests/) send GraphQL queries through our schema and
resolvers to a real Postgres database, and check the responses. They use
Apollo Server's `executeOperation`, so they don't start the HTTP server. The
tests set the logged-in user directly, since that is all the resolvers read
from the session.

Run the tests with:

```sh
cd backend
pnpm test
```

The tests run their own Postgres server, separate from the development
database, so you don't need `pnpm db:setup` or the book dataset, only
PostgreSQL installed (see above). Before the tests run,
[tests/globalSetup.ts](./tests/globalSetup.ts):

- creates a temporary database folder named `test-db-data` (gitignored)
- starts Postgres from it on port 5434, so it doesn't collide with the
  development database on port 5433
- deletes and creates the database `readr_test`, runs our migrations and inserts
  a small set of test books from [tests/fixtures.ts](./tests/fixtures.ts)

When the tests are done, Postgres is stopped and the folder is deleted. As a safety check, the setup
refuses to reset a database whose name doesn't end with `_test`.

The tests cover searching, filtering, sorting and paging through books, getting
one book, the lists of filter options and how they are counted for a search, and adding and removing favorites (also
that users must be logged in, and only see their own favorites).

> [!NOTE]
> The test database is very small, so the tests do not check or verify the performance of our database.
> This is rather done by careful planning of indexes and checking the results of `EXPLAIN` queries to see if indexes and efficient strategies are used.

## GraphQL types

Whenever you change the GraphQL schema in the folder [./src/schema](./src/schema/), please run the following command:

```sh
pnpm exec graphql-codegen
```

This will create new TypeScript types for the modified schema.
