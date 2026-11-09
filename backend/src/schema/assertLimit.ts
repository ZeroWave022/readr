import { GraphQLError } from "graphql/error";

const MAX_LIMIT = 100;

function assertLimit(limit: number) {
  if (limit > MAX_LIMIT) {
    throw new GraphQLError(`Limit must be at most ${MAX_LIMIT}.`, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
}

export { assertLimit };
