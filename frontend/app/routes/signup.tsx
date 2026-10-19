import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { authClient } from "~/api/auth";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/Field";
import { Input } from "~/components/ui/Input";
import { Spinner } from "~/components/ui/Spinner";
import { toast } from "~/components/ui/Toast";
import { SiDiscord, SiGithub } from "@icons-pack/react-simple-icons";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";

// Matches better-auth's default minPasswordLength.
const MIN_PASSWORD_LENGTH = 8;

const formSchema = z.object({
  name: z.string().min(1, "Enter your name."),
  email: z.email("Enter a valid email address."),
  password: z
    .string()
    .min(
      MIN_PASSWORD_LENGTH,
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    ),
  confirmPassword: z.string().min(1, "Confirm your password."),
});

export function meta() {
  return [{ title: "Sign up | Readr" }];
}

export default function SignupPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [collapsibleOpen, setCollapsibleOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const { error } = await authClient.signUp.email({
        name: value.name,
        email: value.email,
        password: value.password,
      });

      if (error) {
        setServerError(
          error.message ?? "Could not create account. Please try again.",
        );
        return;
      }

      toast.add({
        description: `Welcome to Readr, ${value.name}! Your account has been created successfully.`,
        type: "success",
      });

      await navigate("/");
    },
  });

  return (
    <main className="grid place-items-center px-4 py-20">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl">Sign up</h1>
          </CardTitle>
          <CardDescription>Create an account to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="signup-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.Field name="name">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        autoComplete="name"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>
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
                        aria-describedby="password-description"
                        autoComplete="new-password"
                      />
                      <FieldDescription id="password-description">
                        At least {MIN_PASSWORD_LENGTH} characters.
                      </FieldDescription>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>
              <form.Field
                name="confirmPassword"
                validators={{
                  onChangeListenTo: ["password"],
                  onChange: ({ value, fieldApi }) => {
                    if (value !== fieldApi.form.getFieldValue("password")) {
                      return { message: "Passwords do not match." };
                    }
                    return undefined;
                  },
                }}
              >
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Confirm password
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="password"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        autoComplete="new-password"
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
                form="signup-form"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting && <Spinner aria-hidden="true" />}
                Sign up
              </Button>
            )}
          </form.Subscribe>
          <Button
            onClick={() =>
              void authClient.signIn.social({
                provider: "github",
                callbackURL: `${import.meta.env.VITE_APP_URL}/project2/`,
              })
            }
            variant="outline"
          >
            <SiGithub className="mr-2 h-4 w-4" />
            Sign up with GitHub
          </Button>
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
                Sign up with Discord
              </Button>
            </CollapsibleContent>
          </Collapsible>
          <p className="text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary underline">
              Log in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
