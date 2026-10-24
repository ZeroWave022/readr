import { useState } from "react";
import { Button } from "~/components/ui/Button";
import { CheckIcon } from "~/components/icons/CheckIcon";
import type { Book } from "~/api/types";
import { cn } from "~/lib/utils";

interface FavoriteButtonProps {
  book: Book;
}

function FavoriteButton({ book }: FavoriteButtonProps) {
  const [favorites, setFavorites] = useState<string[]>(() => {
    const rawFavorites = localStorage.getItem("favorites");
    return JSON.parse(rawFavorites ?? "[]") as string[];
  });

  const saveFavorite = () => {
    const rawFavorites = localStorage.getItem("favorites");
    let savedFavorites = JSON.parse(rawFavorites ?? "[]") as string[];

    if (savedFavorites.includes(book.id)) {
      // Remove from favorites if already present
      savedFavorites = savedFavorites.filter((id) => id !== book.id);
    } else {
      savedFavorites.push(book.id);
    }

    localStorage.setItem("favorites", JSON.stringify(savedFavorites));
    setFavorites(savedFavorites);
  };

  const isFavorite = favorites.includes(book.id);

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={cn("absolute right-2 top-2 z-10 bg-favorite-button text-xl", {
        isFavorite: "border-primary text-primary",
      })}
      onClick={saveFavorite}
      aria-label={
        // Toggle the accessibility label based on the current state for screen readers
        isFavorite
          ? `Remove ${book.title} from favorites`
          : `Add ${book.title} to favorites`
      }
      aria-pressed={isFavorite}
    >
      {isFavorite ? <CheckIcon /> : "+"}
    </Button>
  );
}

export { FavoriteButton };
