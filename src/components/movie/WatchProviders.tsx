import { img } from "@/lib/utils";
import type { Provider, RegionProviders } from "@/types/tmdb";

function Row({ label, items }: { label: string; items?: Provider[] }) {
  if (!items?.length) return null;
  return (
    <div className="mb-3">
      <p className="mb-1.5 text-xs text-white/50">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.provider_id} src={img(p.logo_path, "w92")!} alt={p.provider_name} title={p.provider_name} className="h-10 w-10 rounded-xl border border-white/10" />
        ))}
      </div>
    </div>
  );
}

export default function WatchProviders({ data }: { data?: RegionProviders }) {
  const has = data && (data.flatrate?.length || data.rent?.length || data.buy?.length);
  return (
    <div className="glass p-5">
      <h2 className="mb-3 text-lg font-semibold">Where to watch (India)</h2>
      {has ? (
        <>
          <Row label="Stream" items={data!.flatrate} />
          <Row label="Rent" items={data!.rent} />
          <Row label="Buy" items={data!.buy} />
          {data!.link && (
            <a href={data!.link} target="_blank" rel="noreferrer" className="text-xs text-lb-blue hover:underline">
              Full availability on TMDB
            </a>
          )}
        </>
      ) : (
        <p className="text-sm text-white/50">No streaming info for India yet.</p>
      )}
    </div>
  );
}
