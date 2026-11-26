import { useState } from "react";
import z from "zod";

import { authClient } from "~/api/auth";
import { getAuthErrorMessage } from "~/api/authErrors";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/Card";
import { FieldError, FieldGroup } from "~/components/ui/Field";
import { toast } from "~/components/ui/Toast";
import { useAppForm } from "~/hooks/useAppForm";

const MAX_BIO_LENGTH = 300;

const profileFormSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  bio: z
    .string()
    .max(MAX_BIO_LENGTH, `Bio must be at most ${MAX_BIO_LENGTH} characters.`),
});

interface ProfileFormProps {
  name: string;
  bio: string;
  disabled?: boolean;
}

function ProfileForm({ name, bio, disabled = false }: ProfileFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useAppForm({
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
      <form.AppForm>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          {/* Disabling the fieldset disables every input and button in it */}
          <fieldset
            disabled={disabled}
            className="space-y-6 disabled:cursor-not-allowed"
          >
            <CardContent>
              <FieldGroup>
                <form.AppField name="name">
                  {(field) => (
                    <field.TextField label="Name" autoComplete="name" />
                  )}
                </form.AppField>
                <form.AppField name="bio">
                  {(field) => (
                    <field.TextareaField
                      label="Bio"
                      description={`${field.state.value.length}/${MAX_BIO_LENGTH} characters.`}
                    />
                  )}
                </form.AppField>
                <FieldError>{serverError}</FieldError>
              </FieldGroup>
            </CardContent>
            <CardFooter>
              <form.SubmitButton size="lg" className="w-full">
                {disabled ? "Unavailable for example user" : "Save profile"}
              </form.SubmitButton>
            </CardFooter>
          </fieldset>
        </form>
      </form.AppForm>
    </Card>
  );
}

export { ProfileForm };
