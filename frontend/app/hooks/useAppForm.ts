import { createFormHook } from "@tanstack/react-form";
import { SubmitButton } from "~/components/forms/SubmitButton/SubmitButton";
import { TextareaField } from "~/components/forms/TextareaField/TextareaField";
import { TextField } from "~/components/forms/TextField/TextField";
import { fieldContext, formContext } from "~/hooks/formContext";

const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    TextareaField,
  },
  formComponents: {
    SubmitButton,
  },
});

export { useAppForm };
