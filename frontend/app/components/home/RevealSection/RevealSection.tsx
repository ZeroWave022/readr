import { useInView } from "~/hooks/useInView";
import { cn } from "~/lib/utils";

function RevealSection({
  className,
  ...props
}: React.ComponentProps<"section">) {
  const { ref, inView } = useInView<HTMLElement>();

  return (
    <section
      ref={ref}
      className={cn(
        "motion-safe:transition motion-safe:duration-700 motion-safe:ease-out",
        !inView && "motion-safe:translate-y-8 motion-safe:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

export { RevealSection };
