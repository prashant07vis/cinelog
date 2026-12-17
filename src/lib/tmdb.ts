import type {
  MovieDetails,
  MovieSummary,
  Paged,
} from "@/types/tmdb";

const BASE = "https://api.themoviedb.org/3";

export class TmdbError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Server-only TMDB fetch. Accepts either a v3 API key or a v4 read-access token. */
export async function tmdb<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  revalidate = 3600
): Promise<T> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new TmdbError("TMDB_API_KEY is missing. Add it to .env.local", 500);
  }
  const url = new URL(BASE + path);
  url.searchParams.set("language", "en-US");
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }
  const headers: Record<string, string> = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);

  const res = await fetch(url, { headers, next: { revalidate } });
  if (!res.ok) throw new TmdbError(`TMDB request failed (${res.status})`, res.status);
  return res.json() as Promise<T>;
}

export const getTrending = () => tmdb<Paged<MovieSummary>>("/trending/movie/week");
export const getPopular = () => tmdb<Paged<MovieSummary>>("/movie/popular");
export const getTopRated = () => tmdb<Paged<MovieSummary>>("/movie/top_rated");
export const getNowPlaying = () =>
  tmdb<Paged<MovieSummary>>("/movie/now_playing", { region: "IN" });

export const searchMovies = (query: string, page = 1) =>
  tmdb<Paged<MovieSummary>>("/search/movie", { query, page, include_adult: "false" }, 300);

export const getMovie = (id: string) =>
  tmdb<MovieDetails>(`/movie/${id}`, {
    append_to_response: "credits,videos,similar,recommendations,watch/providers",
  });

export type GenreSort = "popular" | "rating" | "newest";

export const discoverByGenre = (genreId: string, sort: GenreSort, page = 1) => {
  const sort_by =
    sort === "rating"
      ? "vote_average.desc"
      : sort === "newest"
      ? "primary_release_date.desc"
      : "popularity.desc";
  return tmdb<Paged<MovieSummary>>("/discover/movie", {
    with_genres: genreId,
    sort_by,
    page,
    "vote_count.gte": sort === "popular" ? 50 : 300,
    "primary_release_date.lte": new Date().toISOString().slice(0, 10),
    include_adult: "false",
  });
};

export const GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];
export const getBollywood = () =>
  tmdb<Paged<MovieSummary>>("/discover/movie", {
    with_original_language: "hi",
    sort_by: "popularity.desc",
    "vote_count.gte": 50,
    "primary_release_date.lte": new Date().toISOString().slice(0, 10),
    region: "IN",
  });