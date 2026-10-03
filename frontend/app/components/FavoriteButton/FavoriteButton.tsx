import { useState } from "react";
import { CheckIcon } from "~/components/icons/CheckIcon";
import type { Book } from "~/api/types";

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

  return (
    <button
      type="button"
      className={`absolute right-2 top-2 flex items-center justify-center h-8 w-8 cursor-pointer bg-surface text-2xl rounded-base border ${favorites.includes(book.id) ? "border-success text-success" : "border-border text-theme hover:border-theme"}`}
      onClick={saveFavorite}
      aria-label={
        // Toggle the accessibility label based on the current state for screen readers
        favorites.includes(book.id)
          ? `Remove ${book.title} from favorites`
          : `Add ${book.title} to favorites`
      }
      aria-pressed={favorites.includes(book.id)}
    >
      {favorites.includes(book.id) ? <CheckIcon /> : "+"}
    </button>
  );
}

export { FavoriteButton };
