"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { isFirebaseConfigured } from "@/lib/firebase";
import { deleteReview, getReviewsForMovie } from "@/lib/firestore/reviews";
import type { Review } from "@/types/firebase";
import ReviewCard from "./ReviewCard";
import { onReviewsChanged } from "@/lib/reviewEvents";

export default function MovieReviews({ movieId }: { movieId: number }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[] | null>(null);

  const load = useCallback(() => {
    if (!isFirebaseConfigured) return setReviews([]);
    getReviewsForMovie(movieId).then(setReviews).catch(() => setReviews([]));
  }, [movieId]);

    useEffect(() => {
    load();
    return onReviewsChanged(load);
  }, [load]);

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Reviews {reviews && reviews.length > 0 && <span className="text-white/40">({reviews.length})</span>}</h2>
      {reviews === null ? (
        <p className="text-sm text-white/50">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-white/50">No reviews yet. Be the first to log this film.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              canDelete={user?.uid === r.userId}
              onDelete={async () => {
                                await deleteReview(r.userId, r.movieId);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
