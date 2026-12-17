import MovieCard, { type CardMovie } from "@/components/movie/MovieCard";

/** Endless auto-scrolling row of posters. Pauses on hover. */
export default function MovieMarquee({ title, movies }: { title: string; movies: CardMovie[] }) {
  const list = movies.filter((m) => m.poster_path).slice(0, 20);
  if (!list.length) return null;

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="marquee overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex" inert={copy === 1}>
              {list.map((m) => (
                <div key={`${copy}-${m.id}`} className="mr-4 w-36 shrink-0 sm:w-40">
                  <MovieCard movie={m} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}