import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { authClient } from "~/api/auth";
import { EXAMPLE_USER_EMAIL } from "~/lib/constants";
import SettingsPage from "~/routes/settings";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedIn } from "~/test/session";

vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedIn) },
}));

const routes = [{ path: "/settings", Component: SettingsPage }];

function renderSettings() {
  renderRoutes(routes, { initialEntries: ["/settings"] });
}

describe("SettingsPage", () => {
  it("lets a normal user edit the forms", () => {
    renderSettings();

    expect(screen.getByLabelText("Name")).toBeEnabled();
    expect(screen.getByLabelText("Current password")).toBeEnabled();
    expect(screen.getByRole("button", { name: "Save profile" })).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "Change password" }),
    ).toBeEnabled();
  });

  it("disables the forms for the example user", () => {
    const exampleUser = structuredClone(loggedIn);
    if (exampleUser.data) exampleUser.data.user.email = EXAMPLE_USER_EMAIL;
    vi.mocked(authClient.useSession).mockReturnValue(exampleUser);

    renderSettings();

    expect(screen.getByText(/logged in as the example user/)).toBeVisible();
    expect(screen.getByLabelText("Name")).toBeDisabled();
    expect(screen.getByLabelText("Bio")).toBeDisabled();
    expect(screen.getByLabelText("Current password")).toBeDisabled();
    const buttons = screen.getAllByRole("button", {
      name: "Unavailable for example user",
    });
    expect(buttons).toHaveLength(2);
    for (const button of buttons) expect(button).toBeDisabled();
  });
});
