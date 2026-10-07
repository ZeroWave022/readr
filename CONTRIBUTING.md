# Contributing to Readr

This is a guide on setting up and contributing to the project.

## Getting started

Install [Node.js](https://nodejs.org/en/download) and verify you have `npm` installed as well.

Install [pnpm](https://pnpm.io/) if you haven't already.

The easiest way to install pnpm is to use npm:

```sh
npx get-pnpm
```

To learn about other ways to install pnpm, see the [pnpm installation instructions](https://pnpm.io/installation).

Next, install dependencies:

```sh
pnpm i # or: pnpm install
```

Run the application:

```sh
pnpm dev # or: pnpm run dev
```

In order to prepare a production-ready version of the app, run:

```sh
pnpm build # or: pnpm run build
```

## Note on Shadcn CLI

The shadcn CLI which is used to install components using commands like `pnpm dlx shadcn@latest add card` uses a different file name casing style.
While the CLI uses `kebab-case.tsx` as the file name for components, e.g. `alert-dialog.tsx`, we would use `PascalCase.tsx`, e.g. `AlertDialog.tsx`.

If you are adding new Shadcn components to the project using the CLI, please make sure to change the name to the correct casing (PascalCase).
