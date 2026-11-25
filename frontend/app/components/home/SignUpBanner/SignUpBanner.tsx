import { Link } from "react-router";

import { RevealSection } from "~/components/home/RevealSection/RevealSection";
import { buttonVariants } from "~/components/ui/Button";
import { cn } from "~/lib/utils";

function SignUpBanner() {
  return (
    <RevealSection
      aria-labelledby="sign-up-heading"
      className="mx-auto w-full max-w-300 px-10 py-12"
    >
      <article className="flex flex-col items-center gap-4 rounded-2xl bg-linear-to-br from-primary to-blue-900 px-10 py-14 text-center text-primary-foreground">
        <h2 id="sign-up-heading" className="text-3xl tracking-tight">
          Start your reading list
        </h2>
        <p className="max-w-md opacity-90">
          Create a free account to save your favorite books and see which genres
          you like the most.
        </p>
        <nav
          aria-label="Sign up"
          className="flex flex-wrap justify-center gap-3"
        >
          <Link
            to="/signup"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "px-4",
            )}
          >
            Create an account
          </Link>
          <Link
            to="/login"
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              "px-4 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground",
            )}
          >
            Log in
          </Link>
        </nav>
      </article>
    </RevealSection>
  );
}

export { SignUpBanner };
