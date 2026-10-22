import { Link } from "react-router";
import { authClient } from "~/api/auth";
import { Button, buttonVariants } from "~/components/ui/Button";

function Header() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <header className="flex items-center justify-between border-b-2 border-zinc-800 bg-white px-10 py-3.75">
      <h1 className="m-0 text-2xl">Readr</h1>
      {!isPending && session ? (
        <div className="flex items-center gap-4">
          <p>{session.user.name}</p>
          <Button variant="outline" onClick={() => void authClient.signOut()}>
            Log out
          </Button>
        </div>
      ) : (
        <Link to="/login" className={buttonVariants({ variant: "outline" })}>
          Log in
        </Link>
      )}
    </header>
  );
}

export { Header };
