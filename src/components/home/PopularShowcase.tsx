import Link from "next/link";
import { img } from "@/lib/utils";
import type { MovieSummary } from "@/types/tmdb";

const slots = [
  "left-0 top-12 -rotate-6 w-[150px]",
  "left-[115px] top-0 z-10 w-[170px]",
  "left-[230px] top-12 rotate-6 w-[150px]",
];

export default function PopularShowcase({ movies }: { movies: MovieSummary[] }) {
  const trio = movies.filter((m) => m.poster_path).slice(0, 3);
  if (trio.length < 3) return null;

  return (
    <section className="glass grid items-center gap-8 p-6 md:grid-cols-2 md:p-10">
      <div className="relative mx-auto h-[310px] w-[380px] max-w-full">
        {trio.map((m, i) => (
          <Link
            key={m.id}
            href={`/movie/${m.id}`}
            title={m.title}
            className={`absolute aspect-[2/3] overflow-hidden rounded-2xl border border-white/20 shadow-[0_18px_40px_rgba(0,0,0,0.5)] transition duration-300 hover:z-20 hover:-translate-y-2 hover:scale-105 ${slots[i]}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img(m.poster_path, "w342")!} alt={m.title} loading="lazy" className="h-full w-full object-cover" />
          </Link>
        ))}
      </div>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Most Popular Movies</h2>
        <p className="mt-3 max-w-md leading-relaxed text-white/70">
          {trio[0].title}, {trio[1].title} and {trio[2].title} are what everyone is watching right now. Open a film to see
          its trailer, cast, where to stream it in India, and what the community thinks.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/movie/${trio[0].id}`} className="btn btn-primary">
            View details
          </Link>
          <Link href="/genre/28" className="btn btn-ghost">
            Browse genres
          </Link>
        </div>
      </div>
    </section>
  );
}