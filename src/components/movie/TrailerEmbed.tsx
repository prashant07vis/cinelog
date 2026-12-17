import type { Video } from "@/types/tmdb";

export default function TrailerEmbed({ videos }: { videos: Video[] }) {
  const yt = videos.filter((v) => v.site === "YouTube");
  const pick =
    yt.find((v) => v.type === "Trailer" && v.official) ||
    yt.find((v) => v.type === "Trailer") ||
    yt[0];
  if (!pick) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Trailer</h2>
      <div className="aspect-video overflow-hidden rounded-3xl border border-white/10 bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${pick.key}`}
          title={pick.name}
          loading="lazy"
          allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    </section>
  );
}
