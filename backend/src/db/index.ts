import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { authRelations } from "~/db/schema/auth";
import { relations } from "~/db/schema/books";

const db = drizzle(process.env.DATABASE_URL!, {
  relations: { ...relations, ...authRelations },
});

export { db };
