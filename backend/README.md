# Readr - backend

## GraphQL automatically generated types

Whenever you change the GraphQL schema in the folder [./src/schema](./src/schema/), please run the following command:

```sh
pnpm exec graphql-codegen
```

This will create new TypeScript types for the modified schema.
