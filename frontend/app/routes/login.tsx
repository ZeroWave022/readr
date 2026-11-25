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
import { SocialLogins } from "~/components/SocialLogins/SocialLogins";
import { Separator } from "~/components/ui/Separator";
import { EXAMPLE_USER_EMAIL, EXAMPLE_USER_PASSWORD } from "~/lib/constants";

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
          <SocialLogins loginType="login" />
          <p className="text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-primary underline dark:text-blue-300"
            >
              Sign up
            </Link>
          </p>
          <Separator />
          <Button
            variant="secondary"
            type="submit"
            onClick={(e) => {
              e.preventDefault();
              form.setFieldValue("email", EXAMPLE_USER_EMAIL);
              form.setFieldValue("password", EXAMPLE_USER_PASSWORD);
              void form.handleSubmit();
            }}
          >
            Login as example user
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            This will log you in as an example user with email
            "user@example.com" and password "password".
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
