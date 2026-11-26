import { betterAuth } from "better-auth";
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { betterAuth } from "better-auth";

import { db } from "~/db";
import * as schema from "~/db/schema";

const EXAMPLE_USER_EMAIL = "user@example.com";
const EXAMPLE_USER_PASSWORD = "msQBPuJzExgnWGwT";

// Endpoints that would let one visitor change the example user for everyone else
const BLOCKED_FOR_EXAMPLE_USER = [
  "/update-user",
  "/change-password",
  "/change-email",
  "/delete-user",
];

const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      bio: {
        type: "string",
        required: false,
      },
    },
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    },
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID ?? "",
      clientSecret: process.env.DISCORD_CLIENT_SECRET ?? "",
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (!BLOCKED_FOR_EXAMPLE_USER.includes(ctx.path)) return;

      const session = await getSessionFromCtx(ctx);
      if (session?.user.email === EXAMPLE_USER_EMAIL) {
        throw new APIError("FORBIDDEN", {
          message: "The example user cannot be changed.",
        });
      }
    }),
  },
  trustedOrigins: [process.env.FRONTEND_URL ?? "http://localhost:5173"],
});

export { auth, EXAMPLE_USER_EMAIL, EXAMPLE_USER_PASSWORD };
