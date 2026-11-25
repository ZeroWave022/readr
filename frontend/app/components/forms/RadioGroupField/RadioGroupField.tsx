import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { useState } from "react";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "~/components/ui/Field";
import { RadioGroup, RadioGroupItem } from "~/components/ui/RadioGroup";
import { useFieldContext } from "~/hooks/formContext";
import { cn } from "~/lib/utils";

interface RadioOption {
  value: string;
  label: string;
}

interface RadioOptionState {
  checked: boolean;
  selectedValue: string;
  hoveredValue: string | null;
}

type RadioGroupFieldProps = {
  label: string;
  description?: React.ReactNode;
  options: RadioOption[];
  // Replaces the default radio button and label with custom content.
  renderOption?: (
    option: RadioOption,
    state: RadioOptionState,
  ) => React.ReactNode;
} & Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroup>,
  "value" | "defaultValue" | "onValueChange"
>;

function RadioGroupField({
  label,
  description,
  options,
  renderOption,
  className,
  ...props
}: RadioGroupFieldProps) {
  const field = useFieldContext<string>();
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <FieldSet>
      <FieldLegend id={`${field.name}-label`} variant="label">
        {label}
      </FieldLegend>
      {!!description && (
        <FieldDescription id={`${field.name}-description`}>
          {description}
        </FieldDescription>
      )}
      <RadioGroup
        name={field.name}
        value={field.state.value}
        onValueChange={(value) => field.handleChange(String(value))}
        onBlur={field.handleBlur}
        onPointerLeave={() => setHoveredValue(null)}
        aria-labelledby={`${field.name}-label`}
        aria-describedby={description ? `${field.name}-description` : undefined}
        aria-invalid={isInvalid}
        className={cn(renderOption && "flex w-fit gap-1", className)}
        {...props}
      >
        {options.map((option) => {
          const checked = field.state.value === option.value;

          if (renderOption) {
            return (
              <RadioPrimitive.Root
                key={option.value}
                value={option.value}
                aria-label={option.label}
                aria-invalid={isInvalid}
                onPointerEnter={() => setHoveredValue(option.value)}
                className="rounded-sm outline-none not-disabled:cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
              >
                {renderOption(option, {
                  checked,
                  selectedValue: field.state.value,
                  hoveredValue,
                })}
              </RadioPrimitive.Root>
            );
          }

          const id = `${field.name}-${option.value}`;

          // data-invalid on the Field makes the option label red when invalid
          return (
            <Field
              key={option.value}
              orientation="horizontal"
              data-invalid={isInvalid}
            >
              <RadioGroupItem
                id={id}
                value={option.value}
                aria-invalid={isInvalid}
              />
              <FieldLabel htmlFor={id} className="font-normal">
                {option.label}
              </FieldLabel>
            </Field>
          );
        })}
      </RadioGroup>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </FieldSet>
  );
}

export { RadioGroupField, type RadioOption, type RadioOptionState };
