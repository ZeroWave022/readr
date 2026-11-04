import { useLazyQuery } from "@apollo/client/react";
import { useNavigate } from "react-router";
import { ShuffleIcon } from "lucide-react";
import { Button } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";
import { toast } from "~/components/ui/Toast";
import { SEARCH_BOOKS } from "~/hooks/useSearchBooks";

interface SurpriseMeButtonProps {
  bookCount: number;
}

function SurpriseMeButton({ bookCount }: SurpriseMeButtonProps) {
  const navigate = useNavigate();
  const [fetchBook, { loading }] = useLazyQuery(SEARCH_BOOKS);

  async function openRandomBook() {
    try {
      const { data } = await fetchBook({
        variables: {
          title: "",
          limit: 1,
          offset: Math.floor(Math.random() * bookCount),
        },
      });
      const book = data?.searchBooks.books.at(0);
      if (!book) {
        throw new Error("No book found");
      }
      await navigate(`/book/${book.id}`);
    } catch {
      toast.add({
        description: "Could not find a random book. Please try again.",
        type: "error",
      });
    }
  }

  return (
    <Button
      variant="ghost"
      size="lg"
      disabled={bookCount === 0 || loading}
      onClick={() => void openRandomBook()}
    >
      {loading ? <Spinner aria-hidden="true" /> : <ShuffleIcon aria-hidden="true" />}
      Surprise me
    </Button>
  );
}

export { SurpriseMeButton };
