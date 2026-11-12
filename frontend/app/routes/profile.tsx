import { Link, Navigate, useSearchParams } from "react-router";
import { authClient } from "~/api/auth";
import { useFavoriteBooks } from "~/hooks/useFavoriteBooks";
import { parsePageNum } from "~/hooks/useBookSearchParams";
import { BookCard } from "~/components/BookCard/BookCard";
import { BookPagination } from "~/components/BookPagination/BookPagination";
import { PageBreadcrumb } from "~/components/PageBreadcrumb/PageBreadcrumb";
import { ReviewList } from "~/components/ReviewList/ReviewList";
import { Avatar, AvatarFallback } from "~/components/ui/Avatar";
import { Badge } from "~/components/ui/Badge";
import { Button, buttonVariants } from "~/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/Card";
import { Skeleton } from "~/components/ui/Skeleton";
import { useMyReviews, useReviewPage } from "~/hooks/useReviews";
import { FAVORITE_BOOKS_PAGE_LIMIT } from "~/lib/constants";
import { Separator } from "~/components/ui/Separator";

export function meta() {
  return [{ title: "Profile | Readr" }];
}

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const [searchParams] = useSearchParams();
  const page = parsePageNum(searchParams.get("page"));

  const { books, totalCount, topGenres, loading, error } = useFavoriteBooks({
    enabled: !!session,
    page,
  });

  const { page: reviewPage, firstPageSearch: firstReviewPageSearch } =
    useReviewPage();
  const myReviews = useMyReviews({
    enabled: !!session,
    page: reviewPage ?? 1,
  });

  const totalPages = Math.ceil(totalCount / FAVORITE_BOOKS_PAGE_LIMIT);

  if (isPending) {
    return (
      <main className="mx-auto grid w-full max-w-300 gap-6 px-10 py-10 md:grid-cols-3">
        <Skeleton className="h-96" />
        <Skeleton className="h-96 md:col-span-2" />
      </main>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if ((!books || books.length === 0) && !loading && page > 1) {
    return <Navigate to="/profile" replace />;
  }

  if (
    reviewPage === null ||
    (reviewPage > 1 && myReviews.reviews?.length === 0)
  ) {
    // The page is invalid or has no reviews, e.g. after reviews were deleted
    return <Navigate to={{ search: firstReviewPageSearch }} replace />;
  }

  const { user } = session;

  const nameParts = user.name.split(" ");
  const initialsText =
    nameParts.length > 1 ? nameParts[0][0] + nameParts[1][0] : nameParts[0][0];

  return (
    <main>
      <PageBreadcrumb
        items={[
          {
            label: "Home",
            to: {
              pathname: "/",
            },
          },
          { label: "Profile" },
        ]}
      />

      <section className="mx-auto grid w-full max-w-300 items-start gap-6 px-10 py-10 md:grid-cols-3 md:gap-y-0">
        <Card className="md:mt-10">
          <CardHeader className="justify-items-center text-center">
            <Avatar className="size-24">
              <AvatarFallback className="text-3xl">
                {initialsText}
              </AvatarFallback>
            </Avatar>
            <CardTitle>
              <h1 className="text-xl">{user.name}</h1>
            </CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {user.bio ? (
              <p className="whitespace-pre-line">{user.bio}</p>
            ) : (
              <p className="text-muted-foreground">No bio yet.</p>
            )}
            <p className="text-muted-foreground">
              Joined{" "}
              <time dateTime={user.createdAt.toISOString()}>
                {user.createdAt.toLocaleDateString("en", {
                  month: "long",
                  year: "numeric",
                })}
              </time>
            </p>
            {topGenres.length > 0 && (
              <section className="flex flex-col gap-2">
                <h2 className="font-medium">Favorite genres</h2>
                <ul className="flex flex-wrap gap-2">
                  {topGenres.map((genre) => (
                    <li key={genre}>
                      <Badge variant="secondary">{genre}</Badge>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Link
              to="/settings"
              className={buttonVariants({
                variant: "outline",
                className: "w-full",
              })}
            >
              Edit profile
            </Link>
            <Button
              variant="outline"
              className="w-full border-destructive/50 text-destructive"
              onClick={() => {
                void (async () => {
                  await authClient.signOut();
                  location.reload();
                })();
              }}
            >
              Log out
            </Button>
          </CardFooter>
        </Card>

        <section
          aria-labelledby="favorite-books-heading"
          className="flex flex-col md:col-span-2"
        >
          <h2 id="favorite-books-heading" className="text-xl font-medium h-10">
            Favorite books
          </h2>
          {loading ? (
            <ul
              aria-hidden="true"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pb-10"
            >
              {/* Mirrors BookCard's layout so the grid doesn't jump when books load */}
              {Array.from({ length: 3 }, (_, i) => (
                <li
                  key={i}
                  className="flex flex-col rounded-md border-2 border-transparent bg-card p-6"
                >
                  <Skeleton className="mx-6 my-3 aspect-2/3" />
                  <Skeleton className="mt-4 mb-2 h-6 w-3/4" />
                  <Skeleton className="mb-1 h-5 w-1/2" />
                  <Skeleton className="h-5 w-1/4" />
                </li>
              ))}
            </ul>
          ) : error || !books ? (
            <p role="alert">
              Could not load your favorite books. Please try again later.
            </p>
          ) : books.length === 0 ? (
            <p className="text-muted-foreground">
              You have no favorite books yet.{" "}
              <Link
                to="/books"
                className="text-primary underline dark:text-blue-300"
              >
                Browse books
              </Link>
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pb-10">
              {books.map((book) => (
                <li key={book.id}>
                  <BookCard book={book} />
                </li>
              ))}
            </ul>
          )}
          {totalPages > 1 && <BookPagination totalPages={totalPages} />}
        </section>

        <section
          aria-labelledby="my-reviews-heading"
          className="flex flex-col md:col-span-2 md:col-start-2"
        >
          <Separator className="my-4" />
          <h2 id="my-reviews-heading" className="text-xl font-medium h-10">
            My reviews
          </h2>
          {myReviews.error ? (
            <p>Could not load your reviews. Please try again later.</p>
          ) : !myReviews.reviews ? (
            <Skeleton className="h-24" />
          ) : myReviews.reviews.length === 0 ? (
            <p className="text-muted-foreground">
              You have not reviewed any books yet.
            </p>
          ) : (
            <ReviewList
              reviews={myReviews.reviews}
              totalCount={myReviews.totalCount}
              headingId="my-reviews-heading"
            />
          )}
        </section>
      </section>
    </main>
  );
}
