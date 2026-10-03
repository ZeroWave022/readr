import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import express, { type Express } from "express";
import http from "http";
import cors from "cors";
import { expressMiddleware } from "@as-integrations/express5";
import { bookTypeDefs } from "./typeDefs/book";
import { bookResolvers } from "./resolvers/book";
import { mergeResolvers } from "@graphql-tools/merge";

type ApolloContext = {
  token?: string;
};

const PORT = 3001;

// Server setup mostly based on Apollo Server documentation:
// https://www.apollographql.com/docs/apollo-server/getting-started
// https://www.apollographql.com/docs/apollo-server/api/standalone#swapping-to-expressmiddleware
// https://www.apollographql.com/docs/apollo-server/api/express-middleware
const app: Express = express();

const httpServer = http.createServer(app);

const server = new ApolloServer<ApolloContext>({
  typeDefs: [bookTypeDefs],
  resolvers: mergeResolvers([bookResolvers]),
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start();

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
