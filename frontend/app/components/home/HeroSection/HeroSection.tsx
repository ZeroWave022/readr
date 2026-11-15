import { Link, useNavigate } from "react-router";
import { SearchIcon } from "lucide-react";
import { authClient } from "~/api/auth";
import { SurpriseMeButton } from "~/components/home/SurpriseMeButton/SurpriseMeButton";
import { buttonVariants } from "~/components/ui/Button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/InputGroup";
import type { SearchBook } from "~/hooks/useSearchBooks";
import { cn } from "~/lib/utils";
import { useAppForm } from "~/hooks/useAppForm";

const COVER_STYLES = [
  "top-10 left-0 -rotate-8 motion-safe:delay-500",
  "top-0 left-1/2 z-10 -translate-x-1/2",
  "top-10 right-0 rotate-8 motion-safe:delay-1000",
];

function HeroSection({
  books,
  bookCount,
}: {
  books: SearchBook[];
  bookCount: number;
}) {
  const { data: session, isPending } = authClient.useSession();
  const bookCovers = books.filter((book) => book.coverImgUrl).slice(0, 3);
  const navigate = useNavigate();

  const form = useAppForm({
    defaultValues: {
      query: "",
    },
    onSubmit: async ({ value }) => {
      const query = value.query.trim();
      await navigate({
        pathname: "/books",
        search: query ? new URLSearchParams({ q: query }).toString() : "",
      });
    },
  });

  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid max-w-300 items-center gap-12 px-10 py-16 md:grid-cols-2"
    >
      {/* The div wrapper groups the hero text, search form, and navigation for layout purposes. */}
      <div className="flex flex-col gap-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700">
        <h1 id="hero-heading" className="text-5xl tracking-tight">
          Discover books{" "}
          {/* <span> used strictly for inline text styling */}
          <span className="text-primary dark:text-blue-300">worth reading</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          Search thousands of titles, filter by genre, language and length, and
          save the books you <span className="font-semibold">love</span>.
        </p>

        <form
          role="search"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          <form.AppForm>
            <InputGroup className="h-12 bg-card">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <form.Field name="query">
                {(field) => (
                  <InputGroupInput
                    type="search"
                    name={field.name}
                    aria-label="Search for books"
                    placeholder="Search by title or author..."
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                )}
              </form.Field>
              <InputGroupAddon align="inline-end">
                <form.SubmitButton>Search</form.SubmitButton>
              </InputGroupAddon>
            </InputGroup>
          </form.AppForm>
        </form>

        <nav aria-label="Get started" className="flex flex-wrap gap-3">
          <Link to="/books" className={buttonVariants({ size: "lg" })}>
            Browse all books
          </Link>
          {!isPending && !session && (
            <Link
              to="/signup"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Create an account
            </Link>
          )}
          <SurpriseMeButton bookCount={bookCount} />
        </nav>
      </div>

      {bookCovers.length > 0 && (
        <ul
          aria-hidden="true"
          className="relative mx-auto h-96 w-80 max-md:hidden motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-1000"
        >
          {bookCovers.map((book, index) => (
            <li
              key={book.id}
              className={cn(
                "absolute w-44 overflow-hidden rounded-lg shadow-2xl motion-safe:animate-float",
                COVER_STYLES[index],
              )}
            >
              <img
                src={book.coverImgUrl ?? undefined}
                alt=""
                className="aspect-2/3 w-full object-cover"
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export { HeroSection };
