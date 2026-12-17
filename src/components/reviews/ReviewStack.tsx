
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import StarRating from "@/components/ui/StarRating";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getRecentReviews } from "@/lib/firestore/reviews";
import type { StackReview } from "@/lib/trendingReviews";
import { img } from "@/lib/utils";

export default function ReviewStack({
  initial,
}: {
  initial: StackReview[];
}) {
  const [community, setCommunity] = useState<StackReview[]>([]);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const paused = useRef(false);
  const pos = useRef(0);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    getRecentReviews(8)
      .then((list) =>
        setCommunity(
          list
            .filter((r) => r.text && !r.spoiler)
            .map((r) => ({
              id: r.id,
              movieId: r.movieId,
              title: r.title,
              year: r.year ?? "",
              posterPath: r.posterPath,
              author: r.userName,
              rating: r.rating,
              text: r.text.slice(0, 160),
              source: "Cinelog" as const,
            }))
        )
      )
      .catch(() => {});
  }, []);

  const base = [...community, ...initial];
  const items = [...base];

  // Keep at least 7 cards for a continuous animation.
  while (base.length && items.length < 7) {
    items.push(...base);
  }

  const n = items.length;

  useEffect(() => {
    if (!n) return;

    let frame = 0;
    let last = 0;

    const still = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const draw = (t: number) => {
      if (last && !paused.current && !still) {
        pos.current += (t - last) / 2800;
      }

      last = t;

      cards.current.slice(0, n).forEach((el, i) => {
        if (!el) return;

        const o =
          ((((i - pos.current) % n) + n + n / 2) % n) - n / 2;

        const a = Math.abs(o);

        el.style.transform = `translate(${o * o * 10 - 30}px, ${
          o * 115
        }px) rotate(${o * -10}deg) scale(${1 - a * 0.05})`;

        el.style.zIndex = String(Math.round(10 - a));
        el.style.opacity = String(
          Math.max(0, Math.min(1, (3 - a) * 1.5))
        );

        el.style.pointerEvents = a < 2 ? "auto" : "none";
      });

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(frame);
  }, [n]);

  if (!n) return null;

  return (
    <section>
      <h2 className="text-lg font-semibold">
        Popular reviews this week
      </h2>

      <div
        className="relative h-[520px] overflow-hidden"
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
      >
        {items.map((r, i) => (
          <Link
            key={`${r.source}-${r.id}-${i}`}
            href={`/movie/${r.movieId}`}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="absolute left-1/2 top-1/2 -ml-[min(200px,45%)] -mt-[75px] flex h-[150px] w-[min(400px,90%)] gap-3 rounded-2xl border border-white/15 bg-[#171b22] p-3 opacity-0 shadow-2xl"
          >
            {r.posterPath && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={img(r.posterPath, "w185")!}
                alt=""
                className="h-full w-[84px] shrink-0 rounded-lg object-cover"
              />
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">
                {r.title}{" "}
                <span className="font-normal text-white/50">
                  {r.year}
                </span>
              </p>

              <p className="truncate text-xs text-white/60">
                {r.author} · {r.source}
              </p>

              {r.rating !== null && (
                <StarRating value={r.rating} size={13} />
              )}

              <p className="mt-1 line-clamp-3 text-xs text-white/75">
                {r.text}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
