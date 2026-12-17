import Link from "next/link";
import StarRating from "@/components/ui/StarRating";
import { img } from "@/lib/utils";
import type { Review } from "@/types/firebase";
import { Avatar } from "./ReviewCard";

/** Right-hand panel from the reference design. */
export default function FeaturedReview({ review }: { review: Review }) {
  const src = img(review.posterPath, "w780");
  return (
    <div className="space-y-4">
      <div className="glass p-4">
        <div className="mb-3 flex items-center gap-3">
          <Avatar src={review.userPhoto} name={review.userName} size={40} />
          <div className="min-w-0 flex-1">
            <Link href={`/user/${review.username}`} className="font-medium hover:underline">
              {review.userName}
            </Link>
            <p className="truncate text-sm text-white/60">Watched {review.title}</p>
          </div>
          <StarRating value={review.rating} size={14} />
        </div>
        <Link href={`/movie/${review.movieId}`} className="block overflow-hidden rounded-2xl border border-white/10">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={review.title} className="aspect-[4/3] w-full object-cover object-top" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center bg-white/10">{review.title}</div>
          )}
        </Link>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="font-semibold">
            {review.title}
            {review.year ? ` (${review.year})` : ""}
          </p>
          <StarRating value={review.rating} size={14} />
        </div>
      </div>

      {review.text && (
        <div className="glass flex gap-3 p-4">
          <Avatar src={review.userPhoto} name={review.userName} size={40} />
          <div className="min-w-0">
            <p className="text-sm font-medium">Logged a review</p>
            <p className={`mt-1 text-sm leading-relaxed text-white/75 ${review.spoiler ? "blur-sm hover:blur-none" : ""}`}>{review.text}</p>
            {review.spoiler && <p className="mt-1 text-[11px] text-white/40">Spoiler - hover to reveal</p>}
          </div>
        </div>
      )}
    </div>
  );
}
