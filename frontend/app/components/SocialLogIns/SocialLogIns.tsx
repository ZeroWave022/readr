import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/Collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";
import { SiDiscord } from "@icons-pack/react-simple-icons";
import { Button } from "~/components/ui/Button";
import { useState } from "react";
import { authClient } from "~/api/auth";

function SocialLogIns({ logInType }: { logInType: "login" | "signup" }) {
  const [collapsibleOpen, setCollapsibleOpen] = useState(false);

  return (
    <Collapsible
      className="space-y-4"
      onOpenChange={(value) => setCollapsibleOpen(value)}
    >
      <div className="flex justify-center items-center gap-4 font-semibold">
        More options
        <CollapsibleTrigger>
          <Button variant="outline">
            {collapsibleOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="block">
        <Button
          onClick={() =>
            void authClient.signIn.social({
              provider: "discord",
              callbackURL: `${import.meta.env.VITE_APP_URL}/project2/`,
            })
          }
          variant="outline"
        >
          <SiDiscord className="mr-2 h-4 w-4" />
          {logInType === "login" ? "Log in" : "Sign up"} with Discord
        </Button>
      </CollapsibleContent>
    </Collapsible>
  );
}

export { SocialLogIns };
