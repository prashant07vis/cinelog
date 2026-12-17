import Link from "next/link";
import { img } from "@/lib/utils";
import type { MiniMovie } from "@/types/firebase";

const tilt = ["rotate-0", "rotate-[3deg]", "rotate-[7deg]", "rotate-[11deg]"];
const drop = ["translate-y-0", "-translate-y-2", "-translate-y-5", "-translate-y-3"];

/** Overlapping poster stack from the reference design. */
export default function PosterFan({ posters }: { posters: MiniMovie[] }) {
  const items = posters.slice(0, 4);
  return (
    <div className="relative h-[290px] w-full [--step:62px] sm:[--step:74px]">
      {items.map((m, i) => {
        const src = img(m.posterPath, "w342");
        return (
          <Link
            key={m.id}
            href={`/movie/${m.id}`}
            title={m.title}
            className={`absolute top-3 h-[260px] w-[173px] origin-bottom-left overflow-hidden rounded-[1.6rem] border border-white/15 bg-white/10 shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition duration-300 hover:-translate-y-3 sm:h-[272px] sm:w-[181px] ${tilt[i]} ${drop[i]}`}
            style={{ left: `calc(${i} * var(--step))`, zIndex: 10 - i }}
          >
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={m.title} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center p-3 text-center text-sm">{m.title}</span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
