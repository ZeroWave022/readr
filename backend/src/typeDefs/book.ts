const bookTypeDefs = `#graphql
  type Book {
    title: String
    author: String
  }

  extend type Query {
    books: [Book]
  }
`;

export { bookTypeDefs };
