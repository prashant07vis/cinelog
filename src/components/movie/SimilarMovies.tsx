import type { MovieSummary } from "@/types/tmdb";
import MovieGrid from "./MovieGrid";

export default function SimilarMovies({
  recommendations,
  similar,
}: {
  recommendations: MovieSummary[];
  similar: MovieSummary[];
}) {
  const seen = new Set<number>();
  const merged = [...recommendations, ...similar].filter((m) => {
    if (seen.has(m.id) || !m.poster_path) return false;
    seen.add(m.id);
    return true;
  });
  return <MovieGrid title="You might also like" layout="row" movies={merged.slice(0, 16)} />;
}
