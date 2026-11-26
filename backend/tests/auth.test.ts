import { beforeAll, describe, expect, it } from "vitest";

import { EXAMPLE_USER_EMAIL, EXAMPLE_USER_PASSWORD, auth } from "~/auth";

// Signs up a user and returns headers that carry its session cookie.
async function signUp(email: string) {
  const { headers } = await auth.api.signUpEmail({
    body: { email, password: EXAMPLE_USER_PASSWORD, name: "Original name" },
    returnHeaders: true,
  });
  return new Headers({ cookie: headers.get("set-cookie") ?? "" });
}

describe("example user", () => {
  let headers: Headers;

  beforeAll(async () => {
    headers = await signUp(EXAMPLE_USER_EMAIL);
  });

  it("cannot change name or bio", async () => {
    await expect(
      auth.api.updateUser({ headers, body: { name: "Changed", bio: "Hi" } }),
    ).rejects.toMatchObject({ statusCode: 403 });

    const session = await auth.api.getSession({ headers });
    expect(session?.user.name).toBe("Original name");
  });

  it("cannot change password", async () => {
    await expect(
      auth.api.changePassword({
        headers,
        body: {
          currentPassword: EXAMPLE_USER_PASSWORD,
          newPassword: "new-password",
        },
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });
});

describe("other users", () => {
  it("can still change name and bio", async () => {
    const headers = await signUp("someone@example.com");

    await auth.api.updateUser({ headers, body: { name: "Changed" } });

    const session = await auth.api.getSession({ headers });
    expect(session?.user.name).toBe("Changed");
  });
});
