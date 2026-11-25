import { useApolloClient } from "@apollo/client/react";

import { authClient } from "~/api/auth";

/**
 * Returns a function that logs the user out.
 *
 * Apollo Client's cache can hold data that belongs to the user, such as their
 * favorites and reviews, so we clear it when they log out. Reloading the page
 * afterwards also empties the cache, since it only lives in memory, and resets
 * all other state in the app. We still clear it explicitly, so this doesn't
 * depend on the reload.
 */
function useLogOut() {
  const client = useApolloClient();

  return async function logOut() {
    await authClient.signOut();
    // clearStore() only empties the cache. resetStore() would also fetch the
    // active queries again, which is wasted right before a reload
    await client.clearStore();
    location.reload();
  };
}

export { useLogOut };
