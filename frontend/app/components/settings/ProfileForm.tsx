import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import z from "zod";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/Field";
import { Input } from "~/components/ui/Input";
import { Spinner } from "~/components/ui/Spinner";
import { Textarea } from "~/components/ui/Textarea";
import { toast } from "~/components/ui/Toast";

const MAX_BIO_LENGTH = 300;

const profileFormSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  bio: z
    .string()
    .max(MAX_BIO_LENGTH, `Bio must be at most ${MAX_BIO_LENGTH} characters.`),
});

function ProfileForm({ name, bio }: { name: string; bio: string }) {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      name,
      bio,
    },
    validators: {
      onSubmit: profileFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const { error } = await authClient.updateUser({
        name: value.name.trim(),
        bio: value.bio,
      });

      if (error) {
        setServerError(
          getAuthErrorMessage(
            error,
            "Could not update your profile. Please try again.",
          ),
        );
        return;
      }

      toast.add({
        description: "Your profile has been updated.",
        type: "success",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl">Profile</h2>
        </CardTitle>
        <CardDescription>
          Change how your name and bio appear on your profile.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="profile-form"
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
            <form.Field name="bio">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Bio</FieldLabel>
                    <Textarea
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      aria-describedby="bio-description"
                    />
                    <FieldDescription id="bio-description">
                      {field.state.value.length}/{MAX_BIO_LENGTH} characters.
                    </FieldDescription>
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
      <CardFooter>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button
              type="submit"
              form="profile-form"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting && <Spinner aria-hidden="true" />}
              Save profile
            </Button>
          )}
        </form.Subscribe>
      </CardFooter>
    </Card>
  );
}

export { ProfileForm };
