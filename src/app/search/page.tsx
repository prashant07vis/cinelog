import Link from "next/link";
import MovieGrid from "@/components/movie/MovieGrid";
import { GENRES, searchMovies } from "@/lib/tmdb";

export const metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page = "1" } = await searchParams;
  const query = q.trim();
  const p = Math.max(1, Number(page) || 1);

  if (!query) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Search films</h1>
        <p className="text-white/60">Type a title in the search bar, or browse by genre.</p>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((g) => (
            <Link key={g.id} href={`/genre/${g.id}`} className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-1.5 text-sm hover:bg-white/15">
              {g.name}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const data = await searchMovies(query, p);
  const href = (n: number) => `/search?q=${encodeURIComponent(query)}&page=${n}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">
        Results for &quot;{query}&quot; <span className="text-base font-normal text-white/50">({data.total_results})</span>
      </h1>
      {data.results.length === 0 ? (
        <p className="text-white/60">
          No films found. Not sure of the title? <Link href="/ai" className="text-lb-blue hover:underline">Describe it to the AI</Link>.
        </p>
      ) : (
        <MovieGrid movies={data.results} />
      )}
      {data.total_pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          {p > 1 && <Link href={href(p - 1)} className="btn btn-ghost">Previous</Link>}
          <span className="text-white/50">Page {p} of {Math.min(data.total_pages, 500)}</span>
          {p < data.total_pages && <Link href={href(p + 1)} className="btn btn-ghost">Next</Link>}
        </div>
      )}
    </div>
  );
}
