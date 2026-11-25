import { Link } from "react-router";

import { buttonVariants } from "~/components/ui/Button";

function Footer() {
  return (
    <footer className="border-t-2 border-zinc-800 bg-background text-sm text-muted-foreground">
      {/* The div wrapper only controls the footer's responsive layout. */}
      <div className="mx-auto flex flex-col text-center max-w-300 flex-wrap items-center gap-x-6 gap-y-8 px-10 py-12 md:flex-row md:justify-between md:text-left">
        <p className="flex flex-col gap-1">
          <Link to="/" className="text-2xl text-foreground">
            Readr
          </Link>
          Find, save and rate your next book.
        </p>

        <nav aria-label="Footer">
          <Link to="/" className={buttonVariants({ variant: "ghost" })}>
            Home
          </Link>
          <Link to="/books" className={buttonVariants({ variant: "ghost" })}>
            Books
          </Link>
        </nav>

        <p className="w-full border-t border-border pt-6">
          IT2810 Webutvikling | Gruppe 37 | Prosjekt 2 | 2026
        </p>
      </div>
    </footer>
  );
}

export { Footer };
