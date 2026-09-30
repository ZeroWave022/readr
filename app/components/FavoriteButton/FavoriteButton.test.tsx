import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { bookWithCover as book } from "~/test/fixtures/books";

describe("FavoriteButton", () => {
  it("is not pressed when the book is not a favorite", () => {
    render(<FavoriteButton book={book} />);

    const button = screen.getByRole("button", {
      name: "Add The Blade Itself to favorites",
    });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("adds and removes the book in localStorage when clicked", async () => {
    const user = userEvent.setup();
    render(<FavoriteButton book={book} />);
    const button = screen.getByRole("button");

    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAccessibleName(
      "Remove The Blade Itself from favorites",
    );

    const favorites = localStorage.getItem("favorites")!;

    expect(JSON.parse(favorites)).toEqual([book.id]);

    await user.click(button);

    const updatedFavorites = localStorage.getItem("favorites")!;

    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(JSON.parse(updatedFavorites)).toEqual([]);
  });

  it("reads favorites saved in localStorage when it mounts", () => {
    localStorage.setItem("favorites", JSON.stringify([book.id]));

    render(<FavoriteButton book={book} />);

    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });
});
