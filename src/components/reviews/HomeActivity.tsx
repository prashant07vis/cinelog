"use client";

import { useEffect, useMemo, useState } from "react";
import PosterFan from "@/components/movie/PosterFan";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getRecentReviews } from "@/lib/firestore/reviews";
import { img } from "@/lib/utils";
import type { MiniMovie, Review } from "@/types/firebase";
import Link from "next/link";
import DiaryList from "./DiaryList";
import { onReviewsChanged } from "@/lib/reviewEvents";
import FeaturedReview from "./FeaturedReview";
import GlassCard from "@/components/ui/GlassCard";
import Skeleton from "@/components/ui/Skeleton";

export interface FeaturedMovie {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  year: string;
}

export default function HomeActivity({
  fallbackPosters,
  featured,
}: {
  fallbackPosters: MiniMovie[];
  featured: FeaturedMovie | null;
}) {
  const [reviews, setReviews] = useState<Review[] | null>(isFirebaseConfigured ? null : []);
  const [selected, setSelected] = useState<Review | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
        const load = () => {
      getRecentReviews(12)
        .then((r) => {
          setReviews(r);
          setSelected((cur) => r.find((x) => x.id === cur?.id) ?? r[0] ?? null);
        })
        .catch(() => setReviews([]));
    };
    load();
    return onReviewsChanged(load);
  }, []);

  const posters = useMemo(() => {
    const seen = new Set<number>();
    const fromReviews: MiniMovie[] = [];
    for (const r of reviews ?? []) {
      if (!seen.has(r.movieId) && r.posterPath) {
        seen.add(r.movieId);
        fromReviews.push({ id: r.movieId, title: r.title, posterPath: r.posterPath, year: r.year });
      }
    }
    for (const p of fallbackPosters) {
      if (fromReviews.length >= 4) break;
      if (!seen.has(p.id)) fromReviews.push(p);
    }
    return fromReviews.slice(0, 4);
  }, [reviews, fallbackPosters]);

  const hasReviews = !!reviews && reviews.length > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="min-w-0">
        <h2 className="mb-2 text-2xl font-bold tracking-tight">{hasReviews ? "Recent Activity" : "Trending this week"}</h2>
        <PosterFan posters={posters} />

        <h2 className="mb-3 mt-4 text-xl font-bold tracking-tight">Cinephile Diary</h2>
        {reviews === null ? (
          <div className="space-y-3">
            <Skeleton className="h-[68px]" />
            <Skeleton className="h-[68px]" />
            <Skeleton className="h-[68px]" />
          </div>
        ) : hasReviews ? (
          <DiaryList reviews={reviews.slice(0, 4)} onSelect={setSelected} selectedId={selected?.id} />
        ) : (
          <GlassCard className="p-5 text-sm text-white/70">
            No reviews yet. Use <span className="font-semibold text-white">Add Film Entry</span> to log a film, and it will show up here.
          </GlassCard>
        )}
      </div>

      <div className="min-w-0">
        {selected ? (
          <FeaturedReview review={selected} />
        ) : featured ? (
          <GlassCard className="p-4">
            <p className="mb-3 text-sm text-white/60">Featured this week</p>
            <Link href={`/movie/${featured.id}`} className="block overflow-hidden rounded-2xl border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {featured.posterPath && <img src={img(featured.posterPath, "w780")!} alt={featured.title} className="aspect-[4/3] w-full object-cover object-top" />}
            </Link>
            <p className="mt-3 font-semibold">
              {featured.title} {featured.year && <span className="font-normal text-white/50">({featured.year})</span>}
            </p>
            <p className="mt-1 line-clamp-4 text-sm text-white/70">{featured.overview}</p>
          </GlassCard>
        ) : null}
      </div>
    </div>
  );
}
