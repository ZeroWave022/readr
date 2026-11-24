# Deployment <!-- omit in toc -->

- [Overview](#overview)
- [Install dependencies](#install-dependencies)
- [Set up the project](#set-up-the-project)
  - [Environment variables](#environment-variables)
  - [Build the frontend](#build-the-frontend)
  - [Build the backend](#build-the-backend)
  - [Prepare the database](#prepare-the-database)
  - [Apply migrations](#apply-migrations)
- [Run the project](#run-the-project)
- [VM setup](#vm-setup)
  - [Install packages](#install-packages)
  - [Set up Apache config](#set-up-apache-config)

## Overview

We have been provided with a virtual machine running Ubuntu 26.04 LTS.
Following the project requirements, we will not be using Docker.
Instead, we will serve the static frontend files using Apache HTTP Server and the backend will run using pm2.

## Install dependencies

Start by installing our dependencies:

- Install [Apache HTTP Server](https://httpd.apache.org/)
  - [Ubuntu docs article](https://ubuntu.com/tutorials/install-and-configure-apache) explaining the installation process
- Install [node 24](https://nodejs.org/en/download)
- Install [pnpm](https://pnpm.io/installation)
- Install [PostgreSQL 18](https://www.postgresql.org/download/)
- Install [pm2](https://pm2.keymetrics.io/)

The binaries provided by PostgreSQL may not be added to path automatically.
If the commands `pg_ctl`, `initdb` or `pm2` fail, do the following:

```sh
cd ~
touch .profile
nano .profile
# And add the following content:
# PATH=$PATH:/usr/lib/postgresql/18/bin/
#
# if [ -f ~/.bashrc ]; then
#     . ~/.bashrc
# fi

# Apply the changes
source .profile
```

This will ensure that the PostgreSQL binaries and binaries installed with pnpm (like pm2) are added to PATH.

## Set up the project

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

Build the frontend, remove the old version and move the new content:

```sh
cd frontend
pnpm build
sudo rm -rf /var/www/html/project2
sudo cp -r build/client/ /var/www/html/project2
```

> [!CAUTION]
> We only move the `client/` folder from the build!
> We do not use React Router's server-side functionality, because our frontend does not use server-side rendering (SSR).
> See [react-router.config.ts](../frontend/react-router.config.ts)

The move must be executed as sudo because the `/var` folders are owned by `root`.

### Build the backend

Build the backend like so:

```sh
cd backend
pnpm build
```

### Prepare the database

We need the seed book data file.
For more details, please check the [backend README.md](../backend/README.md).

Let's download the dataset, unzip and place it in the correct folder:

```sh
curl -L -o comprehensive-literary-greats-dataset.zip https://www.kaggle.com/api/v1/datasets/download/thedevastator/comprehensive-literary-greats-dataset
unzip comprehensive-literary-greats-dataset.zip
# After unzipping, a file named "books_1.Best_Books_Ever.csv" will be placed
# in the current working directory.

mv books_1.Best_Books_Ever.csv ./backend/src/db/seed/book-data.csv
rm comprehensive-literary-greats-dataset.zip
```

Set up the database as usual:

```sh
cd backend
pnpm db:setup
```

> [!CAUTION]
> `pnpm db:setup` deletes the whole database, including all users and their favorites.
> Only use it for the initial setup. After that, apply schema changes with `pnpm db:migrate`.

<!--  -->

> [!NOTE]
> If you receive permission errors, add your user to the `postgres` group by running the following command:
> `sudo usermod -aG postgres $USER`

### Apply migrations

If someone modifies the database schema and creates a migration using `pnpm db:generate`, we need to apply these on the deployment as well.

In order to check for and run new migrations, use the following command:

```sh
cd backend
pnpm db:migrate
```

## Run the project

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

## VM setup

This is what is set up on our VM (`it2810-37.idi.ntnu.no`, Ubuntu 26.04).
Apache was already installed and running.

### Install packages

```sh
# Node 24 from NodeSource
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo bash -
sudo apt install -y nodejs

# pnpm, installed globally
sudo npm install -g pnpm@12

# PostgreSQL 18
sudo apt install -y postgresql
```

### Set up Apache config

The config below does two things, and only applies to the `project2` folder:

- **Client-side routes.** React Router handles routes like `/project2/book/5` in
  the browser. Without this config, opening such a URL directly or reloading the
  page gives a 404, because Apache looks for a file with that path.
  `FallbackResource` makes Apache serve `index.html` instead, so the app can load
  and show the right page.
- **Browser caching.** The files in `assets/` (JavaScript, CSS and fonts) get a
  new name whenever their content changes, so browsers can keep them for a year
  without asking the server again. `index.html` points to the current files, so
  browsers must check it on every visit to get a new version after a deploy.
  `no-cache` does not turn caching off: the browser keeps its copy and only asks
  if it has changed, and gets an empty `304 Not Modified` response if it hasn't.
  `FileETag None` is needed for that check to work, because Apache's gzip
  compression changes the ETag so it never matches, and the browser would then
  download the whole file every time. This needs Apache's `headers` module.

```sh
sudo a2enmod headers
sudo tee /etc/apache2/conf-available/project2.conf > /dev/null <<'CONF'
<Directory /var/www/html/project2>
    FallbackResource /project2/index.html

    <Files "index.html">
        Header set Cache-Control "no-cache"
        FileETag None
    </Files>
</Directory>

<Directory /var/www/html/project2/assets>
    Header set Cache-Control "public, max-age=31536000, immutable"
</Directory>
CONF
sudo a2enconf project2
sudo apache2ctl configtest   # should print "Syntax OK"
sudo systemctl reload apache2
```

This only needs to be run once (and again if the config changes). To check that
it works:

```sh
# Should show "Cache-Control: no-cache" and no ETag
curl -sI http://it2810-37.idi.ntnu.no/project2/ | grep -iE "cache-control|etag"
# Should show "Cache-Control: public, max-age=31536000, immutable"
curl -sI http://it2810-37.idi.ntnu.no/project2/assets/$(ls /var/www/html/project2/assets | grep -m1 '\.js$') | grep -i cache-control
```
