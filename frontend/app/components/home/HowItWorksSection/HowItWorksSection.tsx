import { HeartIcon, SearchIcon, SparklesIcon } from "lucide-react";

import { RevealSection } from "~/components/home/RevealSection/RevealSection";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/Card";

const STEPS = [
  {
    icon: SearchIcon,
    title: "Search and filter",
    description:
      "Find books by title or author, then narrow them down by genre, language, format and length.",
  },
  {
    icon: HeartIcon,
    title: "Save your favorites",
    description:
      "Create an account to keep a list of the books you like, ready whenever you are.",
  },
  {
    icon: SparklesIcon,
    title: "Know your taste",
    description: "Your profile shows the genres you come back to the most.",
  },
];

function HowItWorksSection() {
  return (
    <RevealSection
      aria-labelledby="how-it-works-heading"
      className="mx-auto flex max-w-300 flex-col gap-6 px-10 py-12"
    >
      <h2 id="how-it-works-heading" className="text-3xl tracking-tight">
        How Readr works
      </h2>

      <ol className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, description }) => (
          <li key={title}>
            <Card className="h-full p-6 transition-all duration-200 hover:shadow-xl motion-safe:hover:-translate-y-0.5">
              <CardHeader className="flex flex-col gap-4 p-0">
                {/* The span wraps the decorative step icon for styling and layout purposes. */}
                <span className="grid size-12 place-items-center rounded-full bg-accent text-primary dark:text-blue-300">
                  <Icon aria-hidden="true" />
                </span>
                <CardTitle>
                  <h3 className="text-lg font-bold">{title}</h3>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 text-muted-foreground">
                <p>{description}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </RevealSection>
  );
}

export { HowItWorksSection };
