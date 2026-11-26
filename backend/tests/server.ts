import assert from "node:assert";

import { ApolloServer } from "@apollo/server";

import type { ApolloContext } from "~/index";
import { createBookGenresLoader } from "~/schema/loaders";
import { resolvers } from "~/schema/resolvers.generated";
import { typeDefs } from "~/schema/typeDefs.generated";

// The same schema and resolvers as the real server, without the HTTP layer.
// Queries go through GraphQL and the resolvers to the test database.
const server = new ApolloServer<ApolloContext>({ typeDefs, resolvers });

/**
 * Runs a GraphQL operation against the API. Pass `userId` to run it as a
 * logged-in user: the resolvers only read the user id from the session.
 */
async function execute<TData = Record<string, unknown>>(
  query: string,
  variables?: Record<string, unknown>,
  { userId }: { userId?: string } = {},
) {
  const response = await server.executeOperation<TData>(
    { query, variables },
    {
      contextValue: {
        session: userId
          ? ({ user: { id: userId } } as ApolloContext["session"])
          : null,
        loaders: { bookGenres: createBookGenresLoader() },
      },
    },
  );

  assert(response.body.kind === "single");
  return response.body.singleResult;
}

export { execute };
