import { RevealSection } from "~/components/home/RevealSection/RevealSection";
import { useBookFilters } from "~/hooks/useBookFilters";
import { useCountUp } from "~/hooks/useCountUp";
import { useInView } from "~/hooks/useInView";

interface StatProps {
  label: string;
  value: number;
  start: boolean;
}

function Stat({ label, value, start }: StatProps) {
  const count = useCountUp(value, start);

  // The div groups the term and its associated value.
  return (
    <div className="flex flex-col-reverse items-center gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-4xl font-bold tracking-tight tabular-nums">
        {/* The span elements provide inline text wrappers for the animated count and screen-reader text, 
            so screen readers get the final number instead of every step. */}
        <span aria-hidden="true">{count.toLocaleString("en")}</span>
        <span className="sr-only">{value.toLocaleString("en")}</span>
      </dd>
    </div>
  );
}

interface StatsSectionProps {
  bookCount: number;
}

function StatsSection({ bookCount }: StatsSectionProps) {
  const { genres, languages } = useBookFilters();
  const { ref, inView } = useInView<HTMLDListElement>();

  return (
    <RevealSection
      aria-label="Library statistics"
      className="mx-auto w-full max-w-300 px-10 py-8"
    >
      <dl
        ref={ref}
        className="grid grid-cols-1 gap-6 rounded-xl bg-card py-8 ring-1 ring-foreground/10 sm:grid-cols-3"
      >
        <Stat label="Books" value={bookCount} start={inView} />
        <Stat label="Genres" value={genres.length} start={inView} />
        <Stat label="Languages" value={languages.length} start={inView} />
      </dl>
    </RevealSection>
  );
}

export { StatsSection };
