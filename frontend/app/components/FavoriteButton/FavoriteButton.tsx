import { HeartIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { authClient } from "~/api/auth";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/AlertDialog";
import { Button } from "~/components/ui/Button";
import { buttonVariants } from "~/components/ui/Button";
import { toast } from "~/components/ui/Toast";
import { useFavoriteStatus } from "~/hooks/useFavoriteBooks";
import type { SearchBook } from "~/hooks/useSearchBooks";
import { cn } from "~/lib/utils";

interface FavoriteButtonProps {
  book: SearchBook;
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
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={cn(
          "absolute right-2 top-2 z-10 bg-favorite-button text-xl",
          favorite && "text-primary",
        )}
        onClick={() => void toggleFavorite()}
        // Keeps keyboard focus on the button while saving
        focusableWhenDisabled
        disabled={saving}
        // The label stays the same, aria-pressed tells whether it is a favorite
        aria-label={`Favorite ${book.title}`}
        aria-pressed={favorite}
      >
        <HeartIcon
          fill={favorite ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </Button>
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
