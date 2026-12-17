"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import AddFilmEntryModal from "@/components/reviews/AddFilmEntryModal";
import StarRating from "@/components/ui/StarRating";
import { useAuth } from "@/hooks/useAuth";
import { getReviewsByUser } from "@/lib/firestore/reviews";
import { img } from "@/lib/utils";
import { onReviewsChanged } from "@/lib/reviewEvents";
import type { MiniMovie, Review } from "@/types/firebase";

function monthLabel(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime()) ? "Undated" : d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function Inner() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [editing, setEditing] = useState<MiniMovie | null>(null);

  const load = useCallback(() => {
    if (user) getReviewsByUser(user.uid).then(setReviews).catch(() => setReviews([]));
  }, [user]);
    useEffect(() => {
    load();
    return onReviewsChanged(load);
  }, [load]);

  const groups = useMemo(() => {
    const map = new Map<string, Review[]>();
    for (const r of reviews ?? []) {
      const k = monthLabel(r.watchedOn);
      map.set(k, [...(map.get(k) ?? []), r]);
    }
    return [...map.entries()];
  }, [reviews]);

  if (reviews === null) return <p className="text-sm text-white/50">Loading...</p>;
  if (reviews.length === 0)
    return <p className="text-white/60">Nothing logged yet. Use <span className="text-white">Add Film Entry</span> at the top to log your first film.</p>;

  return (
    <div className="space-y-8">
      {groups.map(([month, items]) => (
        <section key={month}>
          <h2 className="mb-3 text-sm font-semibold text-white/60">{month}</h2>
          <ul className="space-y-2">
            {items.map((r) => (
              <li key={r.id} className="glass flex items-center gap-4 p-3">
                <span className="w-8 shrink-0 text-center text-lg font-semibold text-white/70">{r.watchedOn.slice(8, 10)}</span>
                <Link href={`/movie/${r.movieId}`} className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.posterPath ? <img src={img(r.posterPath, "w92")!} alt="" className="h-16 w-11 rounded-lg object-cover" /> : <div className="h-16 w-11 rounded-lg bg-white/10" />}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/movie/${r.movieId}`} className="block truncate font-medium hover:underline">
                    {r.title} <span className="font-normal text-white/50">{r.year}</span>
                  </Link>
                  <StarRating value={r.rating} size={14} />
                </div>
                <button
                  aria-label={`Edit ${r.title}`}
                  onClick={() => setEditing({ id: r.movieId, title: r.title, posterPath: r.posterPath, year: r.year })}
                  className="rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-white"
                >
                  <Pencil size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AddFilmEntryModal
        open={!!editing}
        movie={editing ?? undefined}
        onClose={() => {
          setEditing(null);
      
        }}
      />
    </div>
  );
}

export default function DiaryPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Your diary</h1>
      <RequireAuth what="your diary">
        <Inner />
      </RequireAuth>
    </div>
  );
}
