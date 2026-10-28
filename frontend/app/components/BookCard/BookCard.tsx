import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/Card";
import type { Book } from "~/api/types";
import { Link, useLocation, useSearchParams } from "react-router";

interface BookCardProps {
  book: Book;
}

function BookCard({ book }: BookCardProps) {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const nextSearchParams = new URLSearchParams(searchParams);

  if (location.pathname === "/profile") {
    nextSearchParams.set("origin", "favorites");
  }

  return (
    <Card className="group relative h-full bg-card p-0 transition-all duration-200 hover:shadow-xl has-[a:focus-visible]:border-ring has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/50">
      <Link
        to={{
          pathname: `/book/${book.id}`,
          search: nextSearchParams.toString(),
        }}
        className="flex h-full flex-col cursor-pointer p-6 rounded-xl"
        aria-label={`View details for ${book.title}`}
      >
        <BookCover book={book} />

        <CardHeader className="mt-4">
          <CardTitle className="font-bold">{book.title}</CardTitle>
        </CardHeader>

        <CardContent className="mt-2">
          <p>{book.author.join(", ")}</p>
          <p>{book.publishedYear ?? "Unknown"}</p>
        </CardContent>
      </Link>

      <FavoriteButton book={book} />
    </Card>
  );
}

export { BookCard };
