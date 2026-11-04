import { GenresSection } from "~/components/home/GenresSection/GenresSection";
import { HeroSection } from "~/components/home/HeroSection/HeroSection";
import { HowItWorksSection } from "~/components/home/HowItWorksSection/HowItWorksSection";
import { StatsSection } from "~/components/home/StatsSection/StatsSection";
import { TopRatedSection } from "~/components/home/TopRatedSection/TopRatedSection";
import { useSearchBooks } from "~/hooks/useSearchBooks";

const TOP_RATED_LIMIT = 8;

export function meta() {
  return [
    { title: "Readr" },
    { name: "description", content: "Welcome to Readr!" },
  ];
}

export default function HomePage() {
  // Shared by the hero covers and the top rated list, so only one request is sent.
  const { books, totalCount, loading } = useSearchBooks({
    filters: {},
    title: "",
    limit: TOP_RATED_LIMIT,
    offset: 0,
    sort: "rating_desc",
  });

  return (
    <main className="pb-10">
      <HeroSection books={books ?? []} />
      <StatsSection bookCount={totalCount} />
      <TopRatedSection books={books} loading={loading} />
      <GenresSection />
      <HowItWorksSection />
    </main>
  );
}
