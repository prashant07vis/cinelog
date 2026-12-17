"use client";

import { Trash2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { deleteList, getList, removeMovieFromList } from "@/lib/firestore/lists";
import { img } from "@/lib/utils";
import type { MovieList } from "@/types/firebase";

export default function ListPage() {
  const { listId } = useParams<{ listId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [list, setList] = useState<MovieList | null | undefined>(undefined);

  useEffect(() => {
    getList(listId).then(setList).catch(() => setList(null));
  }, [listId, user]);

  if (list === undefined) return <p className="text-sm text-white/50">Loading...</p>;
  if (list === null) return <p className="text-white/60">This list doesn&apos;t exist or is private.</p>;
  const owner = user?.uid === list.ownerId;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{list.title}</h1>
          <p className="text-sm text-white/50">
            {list.movies.length} films by {list.ownerName} {!list.isPublic && "(private)"}
          </p>
          {list.description && <p className="mt-2 max-w-2xl text-white/75">{list.description}</p>}
        </div>
        {owner && (
          <button
            onClick={async () => {
              if (!confirm("Delete this list?")) return;
              await deleteList(list.id);
              router.push("/lists");
            }}
            className="btn btn-ghost text-red-300"
          >
            <Trash2 size={15} /> Delete
          </button>
        )}
      </div>

      {list.movies.length === 0 ? (
        <p className="text-white/60">No films yet. Open a film and use <span className="text-white">Add to list</span>.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {list.movies.map((m) => (
            <div key={m.id} className="group relative">
              <Link href={`/movie/${m.id}`}>
                <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {m.posterPath && <img src={img(m.posterPath, "w342")!} alt={m.title} loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <p className="mt-2 truncate text-sm font-medium">{m.title}</p>
              </Link>
              {owner && (
                <button
                  aria-label={`Remove ${m.title}`}
                  onClick={async () => setList({ ...list, movies: await removeMovieFromList(list, m.id) })}
                  className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 opacity-0 hover:bg-red-500 group-hover:opacity-100 focus:opacity-100"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
