import { cn } from "cn";
import { ArrowLeftIcon } from "lucide-react";
import { Link, Navigate } from "react-router";

import { authClient } from "~/api/auth";
import { PageBreadcrumb } from "~/components/PageBreadcrumb/PageBreadcrumb";
import { PasswordForm } from "~/components/settings/PasswordForm/PasswordForm";
import { ProfileForm } from "~/components/settings/ProfileForm/ProfileForm";
import { Skeleton } from "~/components/ui/Skeleton";
import { EXAMPLE_USER_EMAIL } from "~/lib/constants";

export function meta() {
  return [{ title: "Settings | Readr" }];
}

export default function SettingsPage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-lg flex-col gap-6 px-4 py-20">
        <Skeleton className="h-96" />
      </main>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // Everyone shares the example user, so the server blocks changes to it
  const isExampleUser = session.user.email === EXAMPLE_USER_EMAIL;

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
          {
            label: "Profile",
            to: {
              pathname: "/profile",
            },
          },
          { label: "Settings" },
        ]}
      />

      <section className="mx-auto w-full flex max-w-5xl flex-col gap-6 px-4 pt-10 pb-20">
        <h1 className="text-2xl font-medium">Settings</h1>
        <Link
          to="/profile"
          className="flex items-center text-sm text-primary hover:underline dark:text-blue-300"
        >
          <ArrowLeftIcon className="mr-1 inline h-4 w-4" />
          Back to profile
        </Link>
        <p
          className={cn(
            "text-sm text-muted-foreground",
            isExampleUser && "text-destructive text-md font-semibold",
          )}
        >
          {isExampleUser
            ? "You are logged in as the example user, which everyone shares, so its profile and password cannot be changed. Please create your own account to change your profile and password."
            : "Update your profile information and change your password."}
        </p>
        <ProfileForm
          name={session.user.name}
          bio={session.user.bio ?? ""}
          disabled={isExampleUser}
        />
        <PasswordForm disabled={isExampleUser} />
      </section>
    </main>
  );
}
