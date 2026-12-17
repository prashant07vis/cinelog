import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CastList from "@/components/movie/CastList";
import MovieActions from "@/components/movie/MovieActions";
import MovieHero from "@/components/movie/MovieHero";
import SimilarMovies from "@/components/movie/SimilarMovies";
import TrailerEmbed from "@/components/movie/TrailerEmbed";
import WatchProviders from "@/components/movie/WatchProviders";
import MovieReviews from "@/components/reviews/MovieReviews";
import { getOmdbRatings } from "@/lib/omdb";
import { getMovie, TmdbError } from "@/lib/tmdb";
import { formatRuntime, toMini } from "@/lib/utils";
import type { MovieDetails } from "@/types/tmdb";

async function load(id: string): Promise<MovieDetails> {
  if (!/^\d+$/.test(id)) notFound();
  try {
    return await getMovie(id);
  } catch (e) {
    if (e instanceof TmdbError && e.status === 404) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const m = await getMovie(id);
    return { title: m.title, description: m.overview };
  } catch {
    return { title: "Film" };
  }
}

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const movie = await load(id);
  const omdb = await getOmdbRatings(movie.imdb_id);
  const director = movie.credits.crew.find((c) => c.job === "Director")?.name;
  const mini = toMini(movie);

  return (
    <div className="space-y-8">
      <MovieHero movie={movie} omdb={omdb} director={director}>
        <MovieActions movie={mini} />
      </MovieHero>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-8">
          <TrailerEmbed videos={movie.videos.results} />
          <CastList cast={movie.credits.cast} />
        </div>
        <div className="space-y-4">
          <WatchProviders data={movie["watch/providers"]?.results?.IN} />
          <div className="glass space-y-2 p-5 text-sm">
            <h2 className="mb-1 text-lg font-semibold">Details</h2>
            <p><span className="text-white/50">Status:</span> {movie.status}</p>
            <p><span className="text-white/50">Release:</span> {movie.release_date || "TBA"}</p>
            {movie.runtime ? <p><span className="text-white/50">Runtime:</span> {formatRuntime(movie.runtime)}</p> : null}
            <p><span className="text-white/50">Language:</span> {movie.original_language.toUpperCase()}</p>
          </div>
        </div>
      </div>

      <MovieReviews movieId={movie.id} />

      <SimilarMovies recommendations={movie.recommendations.results} similar={movie.similar.results} />
    </div>
  );
}
