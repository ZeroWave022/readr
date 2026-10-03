import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import express, { type Express, type Request, type Response } from "express";
import http from "http";
import cors from "cors";
import { expressMiddleware } from "@as-integrations/express5";
import { parse as parseContentType } from "content-type";

type ApolloContext = {
  token?: string;
};

const typeDefs = `
  type Book {
    title: String
    author: String
  }

  type Query {
    books: [Book]
  }
`;

const books = [
  {
    title: "The Awakening",
    author: "Kate Chopin",
  },
  {
    title: "City of Glass",
    author: "Paul Auster",
  },
];

const resolvers = {
  Query: {
    books: () => books,
  },
};

const PORT = 3001;

// Server setup mostly based on Apollo Server documentation:
// https://www.apollographql.com/docs/apollo-server/getting-started
// https://www.apollographql.com/docs/apollo-server/api/standalone#swapping-to-expressmiddleware
// https://www.apollographql.com/docs/apollo-server/api/express-middleware
const app: Express = express();

const httpServer = http.createServer(app);

const server = new ApolloServer<ApolloContext>({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start();

// according to RFC8259, only UTF-8 is allowed in JSON text
// (see https://datatracker.ietf.org/doc/html/rfc8259#section-8.1)
// RFC 7159 also specifies that JSON could be UTF-16 or UTF-32,
// so we allow for that too
const validCharset = /^utf-(8|((16|32)(le|be)?))$/i;

app.use(
  "/",
  cors<cors.CorsRequest>(),
  express.json(),
  expressMiddleware(server, {
    context: async ({ req }) => ({ token: req.headers.token }),
  }),
);

await new Promise<void>((resolve) =>
  httpServer.listen({ port: PORT }, resolve),
);

console.log(`Server ready at: http://localhost:${PORT}/`);
