import { useState } from "react";
import styles from "./FavoriteButton.module.css";
import { CheckIcon } from "../icons/CheckIcon";
import type { Book } from "../../api/types";

interface FavoriteButtonProps {
  book: Book;
}

function FavoriteButton({ book }: FavoriteButtonProps) {
  const [favorites, setFavorites] = useState<string[]>(() => {
    const rawFavorites = localStorage.getItem("favorites");
    return JSON.parse(rawFavorites ?? "[]");
  });

  const saveFavorite = () => {
    const rawFavorites = localStorage.getItem("favorites");
    let savedFavorites: string[] = JSON.parse(rawFavorites ?? "[]");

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
      className={`${styles.favoriteButton} ${favorites.includes(book.id) ? styles.favoriteButtonActive : ""}`}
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
