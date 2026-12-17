import { Star } from "lucide-react";
import Link from "next/link";
import { img, yearOf } from "@/lib/utils";

export interface CardMovie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date?: string;
  vote_average?: number;
}

export default function MovieCard({ movie }: { movie: CardMovie }) {
  const src = img(movie.poster_path, "w342");
  return (
    <Link href={`/movie/${movie.id}`} className="group block w-full">
            <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] transition duration-300 group-hover:-translate-y-1 group-hover:border-white/30 group-hover:shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={movie.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full items-center justify-center p-3 text-center text-xs text-white/50">{movie.title}</div>
        )}
        {!!movie.vote_average && movie.vote_average > 0 && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-xs font-medium backdrop-blur">
            <Star size={11} className="fill-lb-green text-lb-green" />
            {movie.vote_average.toFixed(1)}
          </span>
        )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-end bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-10 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="text-xs font-semibold text-white">View details &rarr;</span>
        </div>
      </div>
      <p className="mt-2 truncate text-sm font-medium">{movie.title}</p>
      <p className="text-xs text-white/50">{yearOf(movie.release_date)}</p>
    </Link>
  );
}
