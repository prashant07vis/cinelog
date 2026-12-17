import { Clock } from "lucide-react";
import Link from "next/link";
import CommunityBadge from "@/components/reviews/CommunityBadge";
import type { OmdbRatings } from "@/lib/omdb";
import { formatRuntime, img, yearOf } from "@/lib/utils";
import type { MovieDetails } from "@/types/tmdb";

function Pill({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 backdrop-blur">
      <p className="text-[11px] text-white/50">{label}</p>
      <p className={`text-base font-semibold ${tone}`}>{value}</p>
    </div>
  );
}

export default function MovieHero({
  movie,
  omdb,
  director,
  children,
}: {
  movie: MovieDetails;
  omdb: OmdbRatings | null;
  director?: string;
  children?: React.ReactNode;
}) {
  const backdrop = img(movie.backdrop_path, "w1280");
  const poster = img(movie.poster_path, "w500");

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/10">
      {backdrop && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={backdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
      <div className="relative flex flex-col gap-6 p-5 md:flex-row md:p-8">
        <div className="w-40 shrink-0 self-center overflow-hidden rounded-3xl border border-white/15 shadow-2xl md:w-56 md:self-start">
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt={movie.title} className="aspect-[2/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[2/3] items-center justify-center bg-white/10 p-4 text-center">{movie.title}</div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            {movie.title} <span className="font-normal text-white/50">({yearOf(movie.release_date)})</span>
          </h1>
          {movie.tagline && <p className="mt-1 italic text-white/60">{movie.tagline}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/70">
            {movie.runtime ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} /> {formatRuntime(movie.runtime)}
              </span>
            ) : null}
            {director && <span>Directed by {director}</span>}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {movie.genres.map((g) => (
              <Link
                key={g.id}
                href={`/genre/${g.id}`}
                className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs hover:bg-white/15"
              >
                {g.name}
              </Link>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Pill label="TMDB" value={movie.vote_average ? `${movie.vote_average.toFixed(1)}/10` : "N/A"} tone="text-lb-blue" />
            {omdb?.imdb && <Pill label="IMDb" value={`${omdb.imdb}/10`} tone="text-yellow-300" />}
            {omdb?.rottenTomatoes && <Pill label="Rotten Tomatoes" value={omdb.rottenTomatoes} tone="text-lb-orange" />}
            <CommunityBadge movieId={movie.id} />
          </div>

          {movie.overview && <p className="mt-5 max-w-2xl leading-relaxed text-white/80">{movie.overview}</p>}

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
