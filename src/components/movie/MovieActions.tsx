"use client";

import { Bookmark, BookmarkCheck, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AddToListMenu from "@/components/lists/AddToListMenu";
import AddFilmEntryModal from "@/components/reviews/AddFilmEntryModal";
import StarRating from "@/components/ui/StarRating";
import { useAuth } from "@/hooks/useAuth";
import { useWatchlist } from "@/hooks/useWatchlist";
import { getUserReviewForMovie } from "@/lib/firestore/reviews";
import type { MiniMovie, Review } from "@/types/firebase";
import { onReviewsChanged } from "@/lib/reviewEvents";

export default function MovieActions({ movie }: { movie: MiniMovie }) {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { inList, busy, toggle } = useWatchlist(movie);
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<Review | null>(null);

  useEffect(() => {
    if (!user) {
      setMine(null);
      return;
    }
        const load = () => {
      getUserReviewForMovie(user.uid, movie.id).then(setMine).catch(() => {});
    };
    load();
    return onReviewsChanged(load);
  }, [user, movie.id]);

  const guard = (fn: () => void) => () => (user ? fn() : router.push("/login"));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={guard(() => setOpen(true))} className="btn btn-primary">
        <Pencil size={15} />
        {mine ? "Edit your entry" : "Log / Review"}
      </button>
      <button onClick={guard(() => void toggle())} disabled={busy} className="btn btn-ghost">
        {inList ? <BookmarkCheck size={16} className="text-lb-green" /> : <Bookmark size={16} />}
        {inList ? "In watchlist" : "Add to watchlist"}
      </button>
      {profile && <AddToListMenu movie={movie} />}
      {mine && (
        <span className="inline-flex items-center gap-2 text-sm text-white/70">
          Your rating <StarRating value={mine.rating} />
        </span>
      )}
      <AddFilmEntryModal open={open} onClose={() => setOpen(false)} movie={movie} />
    </div>
  );
}
