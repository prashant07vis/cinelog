import Link from "next/link";
import { Lock } from "lucide-react";
import { img } from "@/lib/utils";
import type { MovieList } from "@/types/firebase";

export default function ListCard({ list }: { list: MovieList }) {
  return (
       <Link href={`/lists/${list.id}`} className="glass block p-4 transition hover:-translate-y-1 hover:bg-white/[0.1]"> 
      <div className="mb-3 flex h-28 items-center">
        {list.movies.slice(0, 5).map((m, i) => (
          <div key={m.id} className="relative h-28 w-[76px] overflow-hidden rounded-xl border border-white/15 bg-white/10 shadow-lg" style={{ marginLeft: i ? -28 : 0, zIndex: 5 - i }}>
            {m.posterPath && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img(m.posterPath, "w185")!} alt="" className="h-full w-full object-cover" />
            )}
          </div>
        ))}
        {list.movies.length === 0 && <p className="text-sm text-white/40">Empty list</p>}
      </div>
      <p className="flex items-center gap-1.5 font-semibold">
        {list.title} {!list.isPublic && <Lock size={13} className="text-white/50" />}
      </p>
      <p className="text-xs text-white/50">
        {list.movies.length} films by {list.ownerName}
      </p>
    </Link>
  );
}
