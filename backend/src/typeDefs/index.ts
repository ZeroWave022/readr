import { mergeTypeDefs } from "@graphql-tools/merge";
import { bookTypeDefs } from "./book.ts";

const rootTypeDefs = `#graphql
  type Query {
    _empty: String
  }
`;

const typeDefs = mergeTypeDefs([rootTypeDefs, bookTypeDefs]);

export { typeDefs };
