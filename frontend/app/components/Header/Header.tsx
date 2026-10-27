import { Link } from "react-router";
import { authClient } from "~/api/auth";
import { Button, buttonVariants } from "~/components/ui/Button";
import { cn } from "~/lib/utils";

function Header() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <header className="flex items-center justify-between border-b-2 border-zinc-800 bg-white px-10 py-3.75">
      <section className="flex items-center gap-10">
        <Link to="/">
          <h1 className="m-0 text-2xl">Readr</h1>
        </Link>

        <nav aria-label="Main">
          <Link to="/" className={cn(buttonVariants({ variant: "ghost" }))}>
            Home
          </Link>
          {!isPending && session && (
            <Link
              to="/profile"
              className={cn(buttonVariants({ variant: "ghost" }))}
            >
              Favorites
            </Link>
          )}
        </nav>
      </section>

      {!isPending && session ? (
        <div className="flex items-center gap-4">
          <Link
            to="/profile"
            className={cn(buttonVariants({ variant: "link" }), "text-foreground")}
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
        </div>
      ) : (
        <Link
          to="/login"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Log in
        </Link>
      )}
    </header>
  );
}

export { Header };
