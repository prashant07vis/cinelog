"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import StarRating from "@/components/ui/StarRating";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types/firebase";

export function Avatar({ src, name, size = 36 }: { src: string | null; name: string; size?: number }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" referrerPolicy="no-referrer" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-white/10 text-sm" style={{ width: size, height: size }}>
      {name[0]}
    </span>
  );
}

export default function ReviewCard({
  review,
  canDelete,
  onDelete,
}: {
  review: Review;
  canDelete?: boolean;
  onDelete?: () => void;
}) {
  const [reveal, setReveal] = useState(false);
  const hide = review.spoiler && !reveal;

  return (
    <article className="glass p-4">
      <div className="flex items-center gap-3">
        <Avatar src={review.userPhoto} name={review.userName} />
        <div className="min-w-0 flex-1">
          <Link href={`/user/${review.username}`} className="text-sm font-medium hover:underline">
            {review.userName}
          </Link>
          <p className="text-xs text-white/50">Watched {formatDate(review.watchedOn)}</p>
        </div>
        <StarRating value={review.rating} size={15} />
        {canDelete && (
          <button onClick={onDelete} aria-label="Delete review" className="rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-red-400">
            <Trash2 size={15} />
          </button>
        )}
      </div>
      {review.text && (
        <div className="mt-3">
          <p className={`text-sm leading-relaxed text-white/80 ${hide ? "select-none blur-sm" : ""}`}>{review.text}</p>
          {hide && (
            <button onClick={() => setReveal(true)} className="mt-2 text-xs text-lb-blue hover:underline">
              Contains spoilers - show review
            </button>
          )}
        </div>
      )}
    </article>
  );
}
