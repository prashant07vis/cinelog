"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/firebase";
import { Avatar } from "./ReviewCard";

/** Compact "Cinephile Diary" rows. Pass onSelect to make rows pick a featured review. */
export default function DiaryList({
  reviews,
  onSelect,
  selectedId,
}: {
  reviews: Review[];
  onSelect?: (r: Review) => void;
  selectedId?: string;
}) {
  return (
    <ul className="space-y-3">
      {reviews.map((r) => {
        const inner = (
          <>
            <div className="flex w-14 shrink-0 flex-col items-center gap-1">
              <Avatar src={r.userPhoto} name={r.userName} size={36} />
              <span className="max-w-full truncate text-[11px] text-white/60">{r.userName.split(" ")[0]}</span>
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-xs text-white/60">Reviewed:</p>
              <p className="truncate font-semibold">{r.title}</p>
            </div>
            <span className="shrink-0 text-sm font-medium">{r.rating}/5</span>
          </>
        );
        const cls = cn(
          "flex w-full items-center gap-3 rounded-3xl border bg-white/[0.06] px-4 py-3 transition",
          selectedId === r.id ? "border-white/40 bg-white/[0.1]" : "border-white/10 hover:bg-white/[0.1]"
        );
        return (
          <li key={r.id}>
            {onSelect ? (
              <button onClick={() => onSelect(r)} className={cls}>
                {inner}
              </button>
            ) : (
              <Link href={`/movie/${r.movieId}`} className={cls}>
                {inner}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
