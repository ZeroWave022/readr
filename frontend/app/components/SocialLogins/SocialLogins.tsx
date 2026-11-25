import { SiDiscord, SiGithub } from "@icons-pack/react-simple-icons";

import { authClient } from "~/api/auth";
import { Button } from "~/components/ui/Button";

function SocialLogins({ loginType }: { loginType: "login" | "signup" }) {
  const callbackURL = `${import.meta.env.VITE_APP_URL ?? window.location.origin}${import.meta.env.BASE_URL}`;

  return (
    <>
      <Button
        onClick={() =>
          void authClient.signIn.social({
            provider: "github",
            callbackURL,
          })
        }
        variant="outline"
      >
        <SiGithub className="mr-2 h-4 w-4" />
        {loginType === "login" ? "Log in" : "Sign up"} with GitHub
      </Button>
      <Button
        onClick={() =>
          void authClient.signIn.social({
            provider: "discord",
            callbackURL,
          })
        }
        variant="outline"
      >
        <SiDiscord className="mr-2 h-4 w-4" />
        {loginType === "login" ? "Log in" : "Sign up"} with Discord
      </Button>
    </>
  );
}

export { SocialLogins };
