import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "~/components/ui/Field";
import { Textarea } from "~/components/ui/Textarea";
import { useFieldContext } from "~/hooks/formContext";

type TextareaFieldProps = {
  label: string;
  description?: React.ReactNode;
} & React.ComponentPropsWithoutRef<typeof Textarea>;

function TextareaField({ label, description, ...props }: TextareaFieldProps) {
  const field = useFieldContext<string>();

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Textarea
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid}
        aria-describedby={description ? `${field.name}-description` : undefined}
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

export { TextareaField };
