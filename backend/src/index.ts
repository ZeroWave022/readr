import http from "http";

import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { expressMiddleware } from "@as-integrations/express5";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";

import { auth } from "~/auth";
import { createBookGenresLoader } from "~/schema/loaders";
import { maxAliasesRule } from "~/schema/requestLimits";
import { resolvers } from "~/schema/resolvers.generated";
import { typeDefs } from "~/schema/typeDefs.generated";

export interface ApolloContext {
  session: Awaited<ReturnType<typeof auth.api.getSession>>;
  loaders: {
    bookGenres: ReturnType<typeof createBookGenresLoader>;
  };
}

const PORT = 3001;

// Server setup mostly based on Apollo Server documentation:
// https://www.apollographql.com/docs/apollo-server/getting-started
// https://www.apollographql.com/docs/apollo-server/api/standalone#swapping-to-expressmiddleware
// https://www.apollographql.com/docs/apollo-server/api/express-middleware
const app = express();

const httpServer = http.createServer(app);

const server = new ApolloServer<ApolloContext>({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
  validationRules: [maxAliasesRule],
});

await server.start();

app.all(
  "/api/auth/{*any}",
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
  toNodeHandler(auth),
);

app.use(
  "/",
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
    credentials: true,
  }),
  express.json(),
  expressMiddleware(server, {
    context: async ({ req }) => ({
      session: await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      }),
      loaders: {
        bookGenres: createBookGenresLoader(),
      },
    }),
  }),
);

await new Promise<void>((resolve) =>
  httpServer.listen({ port: PORT }, resolve),
);

console.log(`Server ready at: http://localhost:${PORT}/`);
