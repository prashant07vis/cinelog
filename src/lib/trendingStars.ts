import { tmdb } from "@/lib/tmdb";
import type { MovieSummary, Paged } from "@/types/tmdb";

export interface Star {
  id: number;
  name: string;
  photo: string;
  movieId: number;
  movieTitle: string;
}

interface Cast {
  id: number;
  name: string;
  gender: number; // 1 = female, 2 = male
  profile_path: string | null;
}

const SIX_HOURS = 21600;
const day = (d: Date) => d.toISOString().slice(0, 10);

/** Lead cast of the most popular films released in the last 6 months. "hi" = Bollywood, "en" = Hollywood. */
export async function getTrendingStars(language: "hi" | "en", count = 12): Promise<Star[]> {
  const from = new Date();
  from.setMonth(from.getMonth() - 6);

  const movies = await tmdb<Paged<MovieSummary>>(
    "/discover/movie",
    {
      with_original_language: language,
      sort_by: "popularity.desc",
      "primary_release_date.gte": day(from),
      "primary_release_date.lte": day(new Date()),
      include_adult: "false",
    },
    SIX_HOURS
  );

  const casts = await Promise.all(
    movies.results.slice(0, 12).map(async (movie) => {
      const credits = await tmdb<{ cast: Cast[] }>(`/movie/${movie.id}/credits`, {}, SIX_HOURS).catch(() => null);
      return { movie, cast: (credits?.cast ?? []).slice(0, 4).filter((c) => c.profile_path) };
    })
  );

  const seen = new Set<number>();
  const heroes: Star[] = [];
  const heroines: Star[] = [];
  for (const { movie, cast } of casts) {
    for (const c of cast) {
      if (seen.has(c.id) || (c.gender !== 1 && c.gender !== 2)) continue;
      seen.add(c.id);
      (c.gender === 2 ? heroes : heroines).push({
        id: c.id,
        name: c.name,
        photo: c.profile_path!,
        movieId: movie.id,
        movieTitle: movie.title,
      });
    }
  }

  // alternate hero / heroine
  const stars: Star[] = [];
  for (let i = 0; i < Math.max(heroes.length, heroines.length); i++) {
    if (heroes[i]) stars.push(heroes[i]);
    if (heroines[i]) stars.push(heroines[i]);
  }
  return stars.slice(0, count);
}