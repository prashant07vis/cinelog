import Link from "next/link";
import type { Star } from "@/lib/trendingStars";
import { img } from "@/lib/utils";

export default function HangingStars({
  title,
  stars,
  reverse = false,
}: {
  title: string;
  stars: Star[];
  reverse?: boolean;
}) {
  if (!stars.length) return null;

  // one half must be wider than the screen for a seamless loop
  const half: Star[] = [];
  while (half.length < 12) half.push(...stars);

  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="rope-view no-scrollbar">
        <div
          className={`rope-track ${reverse ? "rope-reverse" : ""}`}
          style={{ animationDuration: `${half.length * 3.5}s` }}
        >
          {[...half, ...half].map((s, i) => {
            const copy = i >= stars.length;
            return (
              <div key={`${s.id}-${i}`} className="rope-item" aria-hidden={copy || undefined}>
                <div
                  className="rope-sway"
                  style={{ animationDuration: `${2.4 + (i % 4) * 0.35}s`, animationDelay: `-${(i % half.length) * 0.7}s` }}
                >
                  <div className="rope-string" style={{ height: 24 + (i % 3) * 18 }} />
                  <Link href={`/movie/${s.movieId}`} tabIndex={copy ? -1 : undefined} className="rope-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img(s.photo, "w185")!} alt={s.name} loading="lazy" className="h-36 w-full rounded-xl object-cover" />
                    <p className="mt-1.5 truncate text-xs font-semibold">{s.name}</p>
                    <p className="truncate text-[11px] text-white/50">{s.movieTitle}</p>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}