import type { authClient } from "~/api/auth";

// Messages we show for known better-auth error codes.
//
// better-auth sends a `code` with every error. We translate the codes we know
// into text that tells the user what to fix. Anything else (server errors,
// unknown codes) gets the generic fallback of the form, so we never show raw
// server output to the user.
//
// The codes come from `authClient.$ERROR_CODES`.
//
// A Map is used (and not a plain object) so that a code like "constructor"
// can never match a property on Object.prototype.
//
// The keys are typed as known codes so a typo is caught, but lookups accept
// any string because the code we get back is just a string.
const AUTH_ERROR_MESSAGES: Map<string, string> = new Map<
  keyof typeof authClient.$ERROR_CODES,
  string
>([
  // Login. Deliberately does not say whether the email or the password was wrong.
  ["INVALID_EMAIL_OR_PASSWORD", "Wrong email or password."],
  ["INVALID_EMAIL", "Enter a valid email address."],
  // Sign up
  ["USER_ALREADY_EXISTS", "An account with this email already exists."],
  [
    "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
    "An account with this email already exists.",
  ],
  ["PASSWORD_TOO_SHORT", "The password is too short."],
  ["PASSWORD_TOO_LONG", "The password is too long."],
  // Change password. In practice, better-auth only sends INVALID_PASSWORD
  // when the current password is wrong.
  ["INVALID_PASSWORD", "The current password is incorrect."],
  // Accounts created with GitHub or Discord have no password to change.
  [
    "CREDENTIAL_ACCOUNT_NOT_FOUND",
    "This account has no password because it was created with a social login.",
  ],
]);

/**
 * Returns a user-friendly message for a better-auth error.
 *
 * @param error The `error` object returned by an `authClient` call.
 * @param fallback The generic message to use when the error code is unknown.
 */
function getAuthErrorMessage(
  error: { code?: string | undefined },
  fallback: string,
): string {
  return (error.code && AUTH_ERROR_MESSAGES.get(error.code)) ?? fallback;
}

export { getAuthErrorMessage };
