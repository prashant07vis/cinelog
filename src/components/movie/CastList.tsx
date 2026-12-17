import { img } from "@/lib/utils";
import type { CastMember } from "@/types/tmdb";

export default function CastList({ cast }: { cast: CastMember[] }) {
  if (!cast.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Cast</h2>
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
        {cast.slice(0, 14).map((c) => {
          const src = img(c.profile_path, "w185");
          return (
            <div key={c.id} className="w-24 shrink-0 text-center">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={c.name} loading="lazy" className="h-24 w-24 rounded-full border border-white/10 object-cover" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/10 text-xl">{c.name[0]}</div>
              )}
              <p className="mt-2 truncate text-xs font-medium">{c.name}</p>
              <p className="truncate text-[11px] text-white/50">{c.character}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
