import type { Review } from "@/types/firebase";

export default function RatingDistribution({ reviews }: { reviews: Review[] }) {
  const buckets = Array.from({ length: 10 }, (_, i) => (i + 1) / 2);
  const counts = buckets.map((b) => reviews.filter((r) => r.rating === b).length);
  const max = Math.max(1, ...counts);
  return (
    <div>
      <div className="flex h-24 items-end gap-1.5">
        {counts.map((c, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${buckets[i]} stars: ${c}`}>
            <span className="text-[10px] text-white/50">{c || ""}</span>
            <div className="w-full rounded-t-md bg-lb-green/80" style={{ height: `${Math.max(4, (c / max) * 70)}%`, opacity: c ? 1 : 0.2 }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-white/40">
        <span>0.5</span>
        <span>5</span>
      </div>
    </div>
  );
}
