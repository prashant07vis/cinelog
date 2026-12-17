
import { tmdb } from "@/lib/tmdb";
import { yearOf } from "@/lib/utils";
import type { MovieSummary } from "@/types/tmdb";

export interface StackReview {
  id: string;
  movieId: number;
  title: string;
  year: string;
  posterPath: string | null;
  author: string;
  rating: number | null;
  text: string;
  source: "TMDB" | "Cinelog";
}

interface TmdbReview {
  id: string;
  author: string;
  content: string;
  author_details: {
    rating: number | null;
  };
}

/** Real user reviews for trending films. */
export async function getTrendingReviews(
  movies: MovieSummary[]
): Promise<StackReview[]> {
  const perMovie = await Promise.all(
    movies.slice(0, 10).map(async (m) => {
      const data = await tmdb<{ results: TmdbReview[] }>(
        `/movie/${m.id}/reviews`,
        {},
        21600
      ).catch(() => null);

      const r = data?.results[0];

      if (!r) return null;

      const review: StackReview = {
        id: r.id,
        movieId: m.id,
        title: m.title,
        year: yearOf(m.release_date),
        posterPath: m.poster_path,
        author: r.author,
        rating: r.author_details.rating
          ? Math.round(r.author_details.rating) / 2
          : null,
        text: r.content
          .replace(/[*_#>]|<[^>]+>/g, "")
          .slice(0, 160),
        source: "TMDB",
      };

      return review;
    })
  );

  return perMovie.filter(
    (r): r is StackReview => r !== null
  );
}
