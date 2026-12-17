import { cn } from "@/lib/utils";
import MovieCard, { type CardMovie } from "./MovieCard";

export default function MovieGrid({
  movies,
  title,
  layout = "grid",
  action,
}: {
  movies: CardMovie[];
  title?: string;
  layout?: "grid" | "row";
  action?: React.ReactNode;
}) {
  if (!movies.length) return null;
  return (
    <section>
      {(title || action) && (
        <div className="mb-3 flex items-end justify-between">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      <div
        className={cn(
          layout === "grid"
            ? "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            : "no-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-2"
        )}
      >
        {movies.map((m) => (
          <div key={m.id} className={layout === "row" ? "w-36 shrink-0 sm:w-40" : undefined}>
            <MovieCard movie={m} />
          </div>
        ))}
      </div>
    </section>
  );
}
