import { createFormHook } from "@tanstack/react-form";

import { RadioGroupField } from "~/components/forms/RadioGroupField/RadioGroupField";
import { SubmitButton } from "~/components/forms/SubmitButton/SubmitButton";
import { TextField } from "~/components/forms/TextField/TextField";
import { TextareaField } from "~/components/forms/TextareaField/TextareaField";
import { fieldContext, formContext } from "~/hooks/formContext";

const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    TextareaField,
    RadioGroupField,
  },
  formComponents: {
    SubmitButton,
  },
});

export { useAppForm };
