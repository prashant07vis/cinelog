import Link from "next/link";
import MovieGrid from "@/components/movie/MovieGrid";
import FaqAccordion from "@/components/home/FaqAccordion";
import HeroCarousel from "@/components/home/HeroCarousel";
import MovieMarquee from "@/components/home/MovieMarquee";
import PopularShowcase from "@/components/home/PopularShowcase";
import HomeActivity from "@/components/reviews/HomeActivity";
import HangingStars from "@/components/stars/HangingStars";
import ReviewStack from "@/components/reviews/ReviewStack";
import { getTrendingReviews } from "@/lib/trendingReviews";

import Reveal from "@/components/ui/Reveal";
import { FAQ } from "@/lib/faq";
import { GENRES, getBollywood, getNowPlaying, getPopular, getTopRated, getTrending } from "@/lib/tmdb";
import { getTrendingStars } from "@/lib/trendingStars";
import { toMini, yearOf } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let data;
  try {
    data = await Promise.all([getTrending(), getPopular(), getTopRated(), getNowPlaying(), getBollywood()]);
  } catch (e) {
    return (
      <div className="glass mx-auto max-w-xl p-6">
        <h1 className="text-lg font-semibold">Set up TMDB to see films</h1>
        <p className="mt-2 text-sm text-white/70">
          {e instanceof Error ? e.message : "Could not reach TMDB."} Copy <code>.env.local.example</code> to{" "}
          <code>.env.local</code>, add your <code>TMDB_API_KEY</code> and restart <code>npm run dev</code>.
        </p>
      </div>
    );
  }

  const [trending, popular, topRated, nowPlaying, bollywood] = data;
  const [bollywoodStars, hollywoodStars] = await Promise.all([
    getTrendingStars("hi").catch(() => []),
    getTrendingStars("en").catch(() => []),
  ]);
  const withPoster = trending.results.filter((m) => m.poster_path);
  const trendingReviews = await getTrendingReviews(trending.results).catch(() => []);
  const top = withPoster[0];

  const heroMovies = trending.results
    .filter((m) => m.backdrop_path)
    .slice(0, 6)
    .map((m) => ({
      id: m.id,
      title: m.title,
      overview: m.overview ?? "",
      backdropPath: m.backdrop_path ?? null,
      year: yearOf(m.release_date),
      rating: m.vote_average,
    }));

  return (
    <div className="space-y-10">
      <HeroCarousel movies={heroMovies} />

      <HomeActivity
        fallbackPosters={withPoster.slice(0, 4).map(toMini)}
        featured={
          top
            ? {
                id: top.id,
                title: top.title,
                posterPath: top.poster_path,
                backdropPath: top.backdrop_path ?? null,
                overview: top.overview ?? "",
                year: yearOf(top.release_date),
              }
            : null
        }
      />

      <HangingStars title="Trending in Bollywood" stars={bollywoodStars} />
      <HangingStars title="Trending in Hollywood" stars={hollywoodStars} reverse />

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {GENRES.map((g) => (
          <Link key={g.id} href={`/genre/${g.id}`} className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-4 py-1.5 text-sm text-white/80 hover:bg-white/15">
            {g.name}
          </Link>
        ))}
      </div>

      <Reveal>
  <ReviewStack initial={trendingReviews} />
</Reveal>
      <Reveal>
        <MovieGrid title="Now playing in India" layout="row" movies={nowPlaying.results} />
      </Reveal>
      <Reveal>
        <MovieGrid title="Popular" layout="row" movies={popular.results} />
      </Reveal>
      <Reveal>
        <MovieGrid title="Top rated of all time" layout="row" movies={topRated.results} />
      </Reveal>

      <PopularShowcase movies={popular.results} />
      <MovieMarquee title="Top Bollywood Hits" movies={bollywood.results} />

      <section className="mx-auto w-full max-w-3xl space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Frequently asked questions</h2>
        <FaqAccordion items={FAQ.slice(0, 5)} />
        <Link href="/faq" className="inline-block text-sm text-lb-blue hover:underline">
          See all questions
        </Link>
      </section>
    </div>
  );
}