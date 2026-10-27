import { defineConfig } from "@eddeee888/gcg-typescript-resolver-files";
import type { CodegenConfig } from "@graphql-codegen/cli";

// Guide: https://the-guild.dev/graphql/codegen/docs/guides/graphql-server-apollo-yoga-with-server-preset
const config: CodegenConfig = {
  schema: "**/schema.graphql",
  generates: {
    "src/schema": defineConfig({
      typesPluginsConfig: {
        useTypeImports: true,
        contextType: "~/index#ApolloContext",
      },
    }),
  },
  hooks: { afterAllFileWrite: ["prettier --write"] },
};

export default config;
