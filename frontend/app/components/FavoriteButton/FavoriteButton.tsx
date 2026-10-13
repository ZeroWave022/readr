import { useState } from "react";
import { Link } from "react-router";
import { authClient } from "~/api/auth";
import { useFavoriteStatus } from "~/api/useFavoriteBooks";
import { CheckIcon } from "~/components/icons/CheckIcon";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/AlertDialog";
import { buttonVariants } from "~/components/ui/Button";
import { toast } from "~/components/ui/Toast";
import type { Book } from "~/api/types";

interface FavoriteButtonProps {
  book: Book;
}

function FavoriteButton({ book }: FavoriteButtonProps) {
  const { data: session } = authClient.useSession();
  const { isFavorite, addFavoriteBook, removeFavoriteBook, saving } =
    useFavoriteStatus({ enabled: !!session });

  const [loginDialogOpen, setLoginDialogOpen] = useState(false);

  const favorite = isFavorite(book.id);

  const toggleFavorite = async () => {
    if (!session) {
      setLoginDialogOpen(true);
      return;
    }

    try {
      if (favorite) {
        await removeFavoriteBook(book.id);
      } else {
        await addFavoriteBook(book.id);
      }
    } catch {
      toast.add({
        description: "Could not update your favorites. Please try again.",
        type: "error",
      });
    }
  };

  return (
    <>
      <button
        type="button"
        className={`absolute right-2 top-2 flex items-center justify-center h-8 w-8 cursor-pointer text-2xl rounded-md border ${favorite ? "border-primary text-primary" : ""}`}
        onClick={() => void toggleFavorite()}
        disabled={saving}
        aria-label={
          // Toggle the accessibility label based on the current state for screen readers
          favorite
            ? `Remove ${book.title} from favorites`
            : `Add ${book.title} to favorites`
        }
        aria-pressed={favorite}
      >
        {favorite ? <CheckIcon /> : "+"}
      </button>
      <AlertDialog open={loginDialogOpen} onOpenChange={setLoginDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Log in to save favorites</AlertDialogTitle>
            <AlertDialogDescription>
              You need an account to save {book.title} to your favorites.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Link to="/login" className={buttonVariants()}>
              Log in
            </Link>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export { FavoriteButton };
