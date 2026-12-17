export interface OmdbRatings {
  imdb?: string;
  rottenTomatoes?: string;
}

/** Optional. Returns IMDb + Rotten Tomatoes scores if OMDB_API_KEY is set. */
export async function getOmdbRatings(imdbId: string | null): Promise<OmdbRatings | null> {
  const key = process.env.OMDB_API_KEY;
  if (!key || !imdbId) return null;
  try {
    const res = await fetch(
      `https://www.omdbapi.com/?apikey=${key}&i=${imdbId}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data.Response === "False") return null;
    const rt = (data.Ratings as { Source: string; Value: string }[] | undefined)?.find(
      (r) => r.Source === "Rotten Tomatoes"
    );
    return {
      imdb: data.imdbRating && data.imdbRating !== "N/A" ? data.imdbRating : undefined,
      rottenTomatoes: rt?.Value,
    };
  } catch {
    return null;
  }
}
