import { db } from "~/db";

import type { ReviewResolvers } from "./../../types.generated";

export const Review: ReviewResolvers = {
  // Some queries load these already.
  // If the query doesn't, but the client asks for them, we load them here
  async user(parent) {
    const user =
      parent.user ??
      (await db.query.user.findFirst({ where: { id: parent.userId } }));

    if (!user) throw new Error(`User ${parent.userId} not found.`);
    return user;
  },
  async book(parent) {
    const book =
      parent.book ??
      (await db.query.books.findFirst({ where: { id: parent.bookId } }));

    if (!book) throw new Error(`Book ${parent.bookId} not found.`);
    return book;
  },
  createdAt: (parent) => parent.createdAt.toISOString(),
  updatedAt: (parent) => parent.updatedAt.toISOString(),
};
