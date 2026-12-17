"use client";

import { useEffect, useState } from "react";
import StarRating from "@/components/ui/StarRating";
import { useAuth } from "@/hooks/useAuth";
import { deleteReview, getUserReviewForMovie, saveReview } from "@/lib/firestore/reviews";
import { today } from "@/lib/utils";
import type { MiniMovie } from "@/types/firebase";

export default function ReviewForm({
  movie,
  onSaved,
}: {
  movie: MiniMovie;
  onSaved: () => void;
}) {
  const { profile } = useAuth();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [watchedOn, setWatchedOn] = useState(today());
  const [spoiler, setSpoiler] = useState(false);
  const [existing, setExisting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!profile) return;
    getUserReviewForMovie(profile.uid, movie.id)
      .then((r) => {
        if (!r) return;
        setExisting(true);
        setRating(r.rating);
        setText(r.text);
        setWatchedOn(r.watchedOn);
        setSpoiler(r.spoiler);
      })
      .catch(() => {});
  }, [profile, movie.id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    if (rating < 0.5) {
      setError("Pick a star rating first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await saveReview(profile, movie, { rating, text, watchedOn, spoiler });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save entry");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!profile) return;
    setBusy(true);
    try {
      await deleteReview(profile.uid, movie.id);
      onSaved();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="font-semibold">
          {movie.title} {movie.year && <span className="font-normal text-white/50">({movie.year})</span>}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <StarRating value={rating} onChange={setRating} size={28} />
        <span className="text-sm text-white/60">{rating ? `${rating}/5` : "Tap to rate"}</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        maxLength={2000}
        placeholder="Write a review (optional)"
        className="field resize-none"
      />
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-white/70">
          Watched on
          <input type="date" value={watchedOn} max={today()} onChange={(e) => setWatchedOn(e.target.value)} className="field w-auto py-1.5" />
        </label>
        <label className="flex items-center gap-2 text-sm text-white/70">
          <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} className="accent-lb-green" />
          Contains spoilers
        </label>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? "Saving..." : existing ? "Update entry" : "Save entry"}
        </button>
        {existing && (
          <button type="button" onClick={remove} disabled={busy} className="btn btn-ghost text-red-300">
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
