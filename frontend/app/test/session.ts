import type { authClient } from "~/api/auth";

type Session = ReturnType<typeof authClient.useSession>;

// What authClient.useSession() returns in tests. Tests mock "~/api/auth" so
// no requests are sent to the auth server. Only the fields our components
// read are filled in, hence the casts.
const loggedOut = {
  data: null,
  isPending: false,
  error: null,
} as unknown as Session;

const loggedIn = {
  data: {
    user: {
      id: "user-1",
      name: "Test User",
      email: "test@example.com",
      createdAt: new Date("2026-01-01"),
    },
    session: { id: "session-1", userId: "user-1" },
  },
  isPending: false,
  error: null,
} as unknown as Session;

export { loggedIn, loggedOut };
