import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

const authClient = createAuthClient({
  baseURL: (import.meta.env.VITE_API_URL as string) || "http://localhost:3001/",
  plugins: [
    inferAdditionalFields({
      user: {
        bio: {
          type: "string",
          required: false,
        },
      },
    }),
  ],
});

export { authClient };
