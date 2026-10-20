import { asc } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { bookGenres } from "~/db/schema";

export const genres: NonNullable<QueryResolvers["genres"]> = async (
  _parent,
  _args,
  _ctx,
) => {
  const rows = await db
    .select({ genre: bookGenres.genre })
    .from(bookGenres)
    .orderBy(asc(bookGenres.genre));

  return rows.map((row) => row.genre);
};
