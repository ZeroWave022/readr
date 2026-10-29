import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { authClient } from "~/api/auth";
import { getAuthErrorMessage } from "~/api/authErrors";
import { Button } from "~/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/Card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/Field";
import { Input } from "~/components/ui/Input";
import { Spinner } from "~/components/ui/Spinner";
import { toast } from "~/components/ui/Toast";
import { SiDiscord, SiGithub } from "@icons-pack/react-simple-icons";

const formSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export function meta() {
  return [{ title: "Log in | Readr" }];
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const { data: session } = authClient.useSession();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const { error, data } = await authClient.signIn.email(value);

      if (error) {
        setServerError(
          getAuthErrorMessage(error, "Could not log in. Please try again."),
        );
        return;
      }

      toast.add({
        description: `Welcome, ${data.user.name}! You've signed in successfully.`,
        type: "success",
      });

      await navigate("/");
    },
  });

  if (session) {
    return <Navigate to="/" />;
  }

  return (
    <main className="grid place-items-center px-4 py-20">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl">Log in</h1>
          </CardTitle>
          <CardDescription>
            Enter your email and password to log in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="login-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.Field name="email">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="email"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        autoComplete="email"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>
              <form.Field name="password">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="password"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        autoComplete="current-password"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>
              <FieldError>{serverError}</FieldError>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-4">
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                type="submit"
                form="login-form"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting && <Spinner aria-hidden="true" />}
                Log in
              </Button>
            )}
          </form.Subscribe>
          <Button
            onClick={() =>
              void authClient.signIn.social({
                provider: "github",
                callbackURL: `${import.meta.env.VITE_APP_URL ?? window.location.origin}${import.meta.env.BASE_URL}`,
              })
            }
            variant="outline"
          >
            <SiGithub className="mr-2 h-4 w-4" />
            Log in with GitHub
          </Button>
          <Button
            onClick={() =>
              void authClient.signIn.social({
                provider: "discord",
                callbackURL: `${import.meta.env.VITE_APP_URL ?? window.location.origin}${import.meta.env.BASE_URL}`,
              })
            }
            variant="outline"
          >
            <SiDiscord className="mr-2 h-4 w-4" />
            Log in with Discord
          </Button>
          <p className="text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary underline">
              Sign up
            </Link>
          </p>
          <Link to="/" className="text-primary underline">
            Continue without an account
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
