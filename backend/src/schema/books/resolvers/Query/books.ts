import type { QueryResolvers } from "./../../../types.generated.ts";

const bookData = [
  {
    title: "The Awakening",
    author: "Kate Chopin",
  },
  {
    title: "City of Glass",
    author: "Paul Auster",
  },
];

export const books: NonNullable<QueryResolvers['books']> = async (
  _parent,
  _arg,
  _ctx,
) => {
  return bookData;
};
