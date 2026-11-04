import { authClient } from "~/api/auth";
import { ForYouSection } from "~/components/home/ForYouSection/ForYouSection";
import { GenresSection } from "~/components/home/GenresSection/GenresSection";
import { HeroSection } from "~/components/home/HeroSection/HeroSection";
import { HowItWorksSection } from "~/components/home/HowItWorksSection/HowItWorksSection";
import { SignUpBanner } from "~/components/home/SignUpBanner/SignUpBanner";
import { StatsSection } from "~/components/home/StatsSection/StatsSection";
import { TopRatedSection } from "~/components/home/TopRatedSection/TopRatedSection";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { HOME_MIN_RATINGS } from "~/lib/constants";

const TOP_RATED_LIMIT = 8;

export function meta() {
  return [
    { title: "Readr" },
    { name: "description", content: "Welcome to Readr!" },
  ];
}

export default function HomePage() {
  const { data: session, isPending } = authClient.useSession();

  const { books, loading } = useSearchBooks({
    filters: { minRatings: HOME_MIN_RATINGS },
    title: "",
    limit: TOP_RATED_LIMIT,
    offset: 0,
    sort: "rating_desc",
  });

  // Only the number of books in the whole library, for the stats and "Surprise me"
  const { totalCount: bookCount } = useSearchBooks({
    filters: {},
    title: "",
    limit: 0,
    offset: 0,
  });

  return (
    <main className="pb-10">
      <HeroSection books={books ?? []} bookCount={bookCount} />
      <StatsSection bookCount={bookCount} />
      {session && <ForYouSection />}
      <TopRatedSection books={books} loading={loading} />
      <GenresSection />
      <HowItWorksSection />
      {!isPending && !session && <SignUpBanner />}
    </main>
  );
}
