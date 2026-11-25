import { type ASTVisitor, GraphQLError, type ValidationContext } from "graphql";

const MAX_ALIASES = 10;

// The same field can only be requested several times in one operation by
// giving each copy an alias, e.g. `a: searchBooks(limit: 100) b: searchBooks(...)`.
// We should therefore limit the number of aliases to prevent abuse,
// e.g. a single request fetching multiple thousand rows.
function maxAliasesRule(context: ValidationContext): ASTVisitor {
  let aliases = 0;

  return {
    Field(node) {
      if (node.alias) aliases++;
    },
    Document: {
      leave() {
        if (aliases > MAX_ALIASES) {
          // Apollo Server responds with GRAPHQL_VALIDATION_FAILED and HTTP 400
          context.reportError(
            new GraphQLError(
              `Operation may use at most ${MAX_ALIASES} aliases, found ${aliases}.`,
            ),
          );
        }
      },
    },
  };
}

export { maxAliasesRule };
