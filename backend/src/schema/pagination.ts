import { GraphQLError } from "graphql/error";

const MAX_LIMIT = 100;

function assertLimit(limit: number) {
  if (limit < 0) {
    throw new GraphQLError("Limit cannot be negative.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  if (limit > MAX_LIMIT) {
    throw new GraphQLError(`Limit must be at most ${MAX_LIMIT}.`, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
}

function assertOffset(offset: number) {
  if (offset < 0) {
    throw new GraphQLError("Offset cannot be negative.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
}

export { assertLimit, assertOffset };
