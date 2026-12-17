"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/hooks/useAuth";
import { getWatchlist, toggleWatchlist } from "@/lib/firestore/watchlist";
import { img } from "@/lib/utils";
import type { WatchlistItem } from "@/types/firebase";

function Inner() {
  const { user } = useAuth();
  const [items, setItems] = useState<WatchlistItem[] | null>(null);

  const load = useCallback(() => {
    if (user) getWatchlist(user.uid).then(setItems).catch(() => setItems([]));
  }, [user]);
  useEffect(load, [load]);

  if (items === null) return <p className="text-sm text-white/50">Loading...</p>;
  if (items.length === 0)
    return (
      <p className="text-white/60">
        Your watchlist is empty. Open any film and choose <span className="text-white">Add to watchlist</span>.
      </p>
    );

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((m) => (
        <div key={m.id} className="group relative">
          <Link href={`/movie/${m.id}`}>
            <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {m.posterPath && <img src={img(m.posterPath, "w342")!} alt={m.title} loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <p className="mt-2 truncate text-sm font-medium">{m.title}</p>
            <p className="text-xs text-white/50">{m.year}</p>
          </Link>
          <button
            aria-label={`Remove ${m.title}`}
            onClick={async () => {
              await toggleWatchlist(user!.uid, m, true);
              load();
            }}
            className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 opacity-0 transition hover:bg-red-500 group-hover:opacity-100 focus:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function WatchlistPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Watchlist</h1>
      <RequireAuth what="your watchlist">
        <Inner />
      </RequireAuth>
    </div>
  );
}
