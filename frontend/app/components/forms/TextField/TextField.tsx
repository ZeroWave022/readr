import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "~/components/ui/Field";
import { Input } from "~/components/ui/Input";
import { useFieldContext } from "~/hooks/formContext";

type TextFieldProps = {
  label: string;
  description?: React.ReactNode;
} & React.ComponentPropsWithoutRef<typeof Input>;

function TextField({
  label,
  description,
  type = "text",
  ...props
}: TextFieldProps) {
  const field = useFieldContext<string>();

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Input
        id={field.name}
        type={type}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid}
        aria-describedby={description ? `${field.name}-description` : undefined}
        // Additional attributes are set by the parent
        {...props}
      />
      {!!description && (
        <FieldDescription id={`${field.name}-description`}>
          {description}
        </FieldDescription>
      )}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

export { TextField };
