import {
  BookIcon,
  HomeIcon,
  LogInIcon,
  LogOutIcon,
  MenuIcon,
  StarIcon,
  UserIcon,
} from "lucide-react";
import { Link } from "react-router";
import { authClient } from "~/api/auth";
import { Button } from "~/components/ui/Button";
import { DarkModeToggle } from "~/components/ui/DarkModeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/DropdownMenu";

function MobileHeaderMenu() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
          >
            <MenuIcon />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="md:hidden">
        <DropdownMenuItem render={<Link to="/" />}>
          <HomeIcon />
          Home
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/books" />}>
          <BookIcon />
          Books
        </DropdownMenuItem>
        {!isPending && session && (
          <DropdownMenuItem render={<Link to="/profile" />}>
            <StarIcon />
            Favorites
          </DropdownMenuItem>
        )}
        <DarkModeToggle variant="dropdownMenu" />
        <DropdownMenuSeparator />
        {!isPending && session ? (
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              Signed in as {session.user.name}
            </DropdownMenuLabel>
            <DropdownMenuItem render={<Link to="/profile" />}>
              <UserIcon />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                void (async () => {
                  await authClient.signOut();
                  location.reload();
                })();
              }}
            >
              <LogOutIcon />
              Log out
            </DropdownMenuItem>
          </DropdownMenuGroup>
        ) : (
          <DropdownMenuItem render={<Link to="/login" />}>
            <LogInIcon />
            Log in
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { MobileHeaderMenu };
