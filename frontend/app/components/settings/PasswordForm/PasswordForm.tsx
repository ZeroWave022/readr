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
import { MIN_PASSWORD_LENGTH } from "~/lib/constants";

const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z
    .string()
    .min(
      MIN_PASSWORD_LENGTH,
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    ),
  confirmPassword: z.string().min(1, "Confirm your new password."),
});

function PasswordForm({ disabled = false }: { disabled?: boolean }) {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useAppForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: passwordFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const { error } = await authClient.changePassword({
        currentPassword: value.currentPassword,
        newPassword: value.newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        setServerError(
          getAuthErrorMessage(
            error,
            "Could not change your password. Please try again.",
          ),
        );
        return;
      }

      toast.add({
        description: "Your password has been changed.",
        type: "success",
      });
      form.reset();
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl">Password</h2>
        </CardTitle>
        <CardDescription>
          Changing your password logs you out on your other devices.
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
                <form.AppField name="currentPassword">
                  {(field) => (
                    <field.TextField
                      label="Current password"
                      type="password"
                      autoComplete="current-password"
                    />
                  )}
                </form.AppField>
                <form.AppField name="newPassword">
                  {(field) => (
                    <field.TextField
                      label="New password"
                      description={`At least ${MIN_PASSWORD_LENGTH} characters.`}
                      type="password"
                      autoComplete="new-password"
                    />
                  )}
                </form.AppField>
                <form.AppField
                  name="confirmPassword"
                  validators={{
                    onChangeListenTo: ["newPassword"],
                    onChange: ({ value, fieldApi }) => {
                      if (
                        value !== fieldApi.form.getFieldValue("newPassword")
                      ) {
                        return { message: "Passwords do not match." };
                      }
                      return undefined;
                    },
                  }}
                >
                  {(field) => (
                    <field.TextField
                      label="Confirm new password"
                      type="password"
                      autoComplete="new-password"
                    />
                  )}
                </form.AppField>
                <FieldError>{serverError}</FieldError>
              </FieldGroup>
            </CardContent>
            <CardFooter>
              <form.SubmitButton size="lg" className="w-full">
                {disabled ? "Unavailable for example user" : "Change password"}
              </form.SubmitButton>
            </CardFooter>
          </fieldset>
        </form>
      </form.AppForm>
    </Card>
  );
}

export { PasswordForm };
