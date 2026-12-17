"use client";

import { useEffect, useState } from "react";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getReviewsForMovie } from "@/lib/firestore/reviews";
import { onReviewsChanged } from "@/lib/reviewEvents";

export default function CommunityBadge({ movieId }: { movieId: number }) {
  const [stat, setStat] = useState<{ avg: number; n: number } | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
        const load = () => {
      getReviewsForMovie(movieId)
        .then((r) => {
          setStat(r.length ? { avg: r.reduce((s, x) => s + x.rating, 0) / r.length, n: r.length } : null);
        })
        .catch(() => {});
    };
    load();
    return onReviewsChanged(load);
  }, [movieId]);

  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 backdrop-blur">
      <p className="text-[11px] text-white/50">Cinelog community</p>
      <p className="text-base font-semibold text-lb-green">
        {stat ? `${stat.avg.toFixed(1)}/5` : "No ratings yet"}
        {stat && <span className="ml-1.5 text-xs font-normal text-white/50">({stat.n})</span>}
      </p>
    </div>
  );
}
