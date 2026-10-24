import type { BookResolvers } from "~/schema/types.generated";

export const Book: BookResolvers = {
  // Use the DataLoader to batch the genres we need to fetch
  async genres(parent, _args, ctx) {
    return ctx.loaders.bookGenres.load(parent.id);
  },
};
