# Deployment

## Install dependencies

Start by installing our dependencies:

- Install [node 24](https://nodejs.org/en/download)
- Install [pnpm](https://pnpm.io/installation)
- Install [PostgreSQL 18](https://www.postgresql.org/download/)
- Install [pm2](https://pm2.keymetrics.io/)

The binaries provided by PostgreSQL may not be added to path automatically.
If the commands `pg_ctl` and `initdb` fail, do the following:

```sh
cd ~
touch .profile
nano .profile
# And add the following line: PATH=$PATH:/usr/lib/postgresql/18/bin/

# Apply the changes
source .profile
```

## Clone the project and set it up

Clone the project:

```sh
git clone https://git.ntnu.no/IT2810-H26/T37-Project-2.git
cd T37-Project-2
```

### Environment variables

This step needs to be done only whenever environment variables are updated (`.env`).

Set the correct environment values for the frontend:

```sh
cd frontend
cp .env.example .env
nano .env # and change the VITE_API_URL
```

And do the same for the backend:

```sh
cd backend
cp .env.example .env
nano .env # and change variables if needed
```

### Build the frontend

Build the frontend and move the content to the correct folder:

```sh
cd frontend
pnpm build
sudo mv build/client/ /var/www/html/project2
```

> [!CAUTION]
> We only move the `client/` folder from the build!
> We do not use React Router's server-side functionality, because our frontend does not use server-side rendering (SSR).
> See [react-router.config.ts](./frontend/react-router.config.ts)

The move must be executed as sudo because the `/var` folders are owned by `root`.

### Building the backend

Build the backend like so:

```sh
cd backend
pnpm build
```

### Prepare the database

Set up the database as usual:

```sh
cd backend
pnpm db:setup
```

> [!NOTE]
> If you receive permission errors, add your user to the `postgres` group by running the following command:
> `sudo usermod -aG postgres $USER`

We also need the seed book data file.
For more details, please check the [backend README.md](./backend/README.md).

Let's download the dataset, unzip and place it in the correct folder:

```sh
curl -L -o comprehensive-literary-greats-dataset.zip https://www.kaggle.com/api/v1/datasets/download/thedevastator/comprehensive-literary-greats-dataset
unzip comprehensive-literary-greats-dataset.zip
# After unzipping, a file named "books_1.Best_Books_Ever.csv" will be placed
# in the current working directory.

mv books_1.Best_Books_Ever.csv ./backend/src/db/seed/book-data.csv
rm comprehensive-literary-greats-dataset.zip
```

## Running the project

The frontend is already handling by the Apache web server by being placed in `/var/www/html/project2`.

In order to run the backend, we use `pm2`.

The first time project is run:

```sh
cd backend
pm2 start --name "backend" --interpreter="/bin/bash" pnpm -- start
```

Afterwards, after changing the backend and building it, it's enough to restart it:

```sh
# This command can be done in any directory on the machine!
pm2 restart backend
```
