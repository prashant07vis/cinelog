import Link from "next/link";
import { notFound } from "next/navigation";
import MovieGrid from "@/components/movie/MovieGrid";
import { cn } from "@/lib/utils";
import { discoverByGenre, GENRES, type GenreSort } from "@/lib/tmdb";

const SORTS: { key: GenreSort; label: string }[] = [
  { key: "popular", label: "Popular" },
  { key: "rating", label: "Highest rated" },
  { key: "newest", label: "Newest" },
];

export default async function GenrePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sort?: string; page?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const genre = GENRES.find((g) => String(g.id) === id);
  if (!genre) notFound();

  const sort = (SORTS.find((s) => s.key === sp.sort)?.key ?? "popular") as GenreSort;
  const page = Math.max(1, Number(sp.page) || 1);
  const data = await discoverByGenre(id, sort, page);
  const href = (n: number) => `/genre/${id}?sort=${sort}&page=${n}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{genre.name}</h1>

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {GENRES.map((g) => (
          <Link key={g.id} href={`/genre/${g.id}`} className={cn("shrink-0 rounded-full border px-4 py-1.5 text-sm", g.id === genre.id ? "border-white bg-white text-black" : "border-white/10 bg-white/[0.06] text-white/80 hover:bg-white/15")}>
            {g.name}
          </Link>
        ))}
      </div>

      <div className="flex gap-2 text-sm">
        {SORTS.map((s) => (
          <Link key={s.key} href={`/genre/${id}?sort=${s.key}`} className={cn("rounded-full px-3 py-1", s.key === sort ? "bg-white/15 text-white" : "text-white/50 hover:text-white")}>
            {s.label}
          </Link>
        ))}
      </div>

      <MovieGrid movies={data.results} />

      <div className="flex items-center justify-center gap-3 text-sm">
        {page > 1 && <Link href={href(page - 1)} className="btn btn-ghost">Previous</Link>}
        <span className="text-white/50">Page {page}</span>
        {page < Math.min(data.total_pages, 500) && <Link href={href(page + 1)} className="btn btn-ghost">Next</Link>}
      </div>
    </div>
  );
}
