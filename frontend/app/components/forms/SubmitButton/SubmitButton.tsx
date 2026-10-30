import { Button } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";
import { useFormContext } from "~/hooks/formContext";

type SubmitButtonProps = {
  children: React.ReactNode;
} & React.ComponentPropsWithoutRef<typeof Button>;

function SubmitButton({ children, ...props }: SubmitButtonProps) {
  const form = useFormContext();

  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <Button type="submit" disabled={isSubmitting} {...props}>
          {isSubmitting && <Spinner aria-hidden="true" />}
          {children}
        </Button>
      )}
    </form.Subscribe>
  );
}

export { SubmitButton };
