import { Link } from "react-router";
import { authClient } from "~/api/auth";
import { MobileHeaderMenu } from "~/components/MobileHeaderMenu/MobileHeaderMenu";
import { Button, buttonVariants } from "~/components/ui/Button";
import { DarkModeToggle } from "~/components/ui/DarkModeToggle";
import { cn } from "~/lib/utils";

function Header() {
  const { data: session, isPending } = authClient.useSession();

  return (
    // The header stays at the top while scrolling, so the navigation is always
    // within reach. Its height is a CSS variable, see index.css
    <header className="sticky top-0 z-40 flex h-(--header-height) items-center justify-between border-b-2 border-zinc-800 bg-white px-10 dark:bg-background">
      <section className="flex items-center gap-10">
        <Link to="/">
          {/* <span> used strictly for inline text styling */}
          <span className="text-2xl">Readr</span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <Link to="/" className={buttonVariants({ variant: "ghost" })}>
            Home
          </Link>
          <Link to="/books" className={buttonVariants({ variant: "ghost" })}>
            Books
          </Link>
          {!isPending && session && (
            <Link
              to="/profile"
              className={buttonVariants({ variant: "ghost" })}
            >
              Favorites
            </Link>
          )}
        </nav>
      </section>

      <MobileHeaderMenu />

      <nav aria-label="Account" className="hidden md:flex items-center gap-2">
        <DarkModeToggle variant="button" />
        {!isPending && session ? (
          <>
            <Link
              to="/profile"
              className={cn(
                buttonVariants({ variant: "link" }),
                "text-foreground",
              )}
            >
              {session.user.name}
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                void (async () => {
                  await authClient.signOut();
                  location.reload();
                })();
              }}
            >
              Log out
            </Button>
          </>
        ) : (
          <Link to="/login" className={buttonVariants({ variant: "outline" })}>
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}

export { Header };
