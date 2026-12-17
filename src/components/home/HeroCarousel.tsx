"use client";

import { ChevronLeft, ChevronRight, Play, Star, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { img } from "@/lib/utils";
import type { Video } from "@/types/tmdb";

export interface HeroMovie {
  id: number;
  title: string;
  overview: string;
  backdropPath: string | null;
  year: string;
  rating: number;
}

type TrailerState = "idle" | "loading" | "none" | "ready";

export default function HeroCarousel({ movies }: { movies: HeroMovie[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [trailerFor, setTrailerFor] = useState<HeroMovie | null>(null);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [trailerState, setTrailerState] = useState<TrailerState>("idle");

  const count = movies.length;
  const go = (n: number) => setI((n + count) % count);

  // Auto-advance every 7s (resets whenever the slide changes).
  useEffect(() => {
    if (paused || trailerFor || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % count), 7000);
    return () => clearTimeout(t);
  }, [i, paused, trailerFor, count]);

  function closeTrailer() {
    setTrailerFor(null);
    setTrailerKey(null);
    setTrailerState("idle");
  }

  useEffect(() => {
    if (!trailerFor) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeTrailer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [trailerFor]);

  async function openTrailer(m: HeroMovie) {
    setTrailerFor(m);
    setTrailerKey(null);
    setTrailerState("loading");
    try {
      const res = await fetch(`/api/tmdb/movie/${m.id}/videos?include_video_language=en,hi,null`);
      const data = (await res.json()) as { results?: Video[] };
      const yt = (data.results ?? []).filter((v) => v.site === "YouTube");
      const pick =
        yt.find((v) => v.type === "Trailer" && v.official) ||
        yt.find((v) => v.type === "Trailer") ||
        yt[0];
      if (pick) {
        setTrailerKey(pick.key);
        setTrailerState("ready");
      } else {
        setTrailerState("none");
      }
    } catch {
      setTrailerState("none");
    }
  }

  if (!count) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Trending films"
      className="relative h-[430px] overflow-hidden rounded-[2rem] border border-white/10 md:h-[540px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {movies.map((m, idx) => {
        const active = idx === i;
        const src = img(m.backdropPath, "w1280");
        return (
          <div
            key={m.id}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              active ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {src && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt=""
                loading={idx === 0 ? "eager" : "lazy"}
                className={`h-full w-full object-cover transition-transform duration-[9000ms] ease-out ${
                  active ? "scale-100" : "scale-110"
                }`}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent" />

            <div
              className={`absolute inset-x-0 bottom-0 p-6 transition duration-700 delay-300 md:max-w-2xl md:p-12 ${
                active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              }`}
            >
              <p className="mb-2 flex items-center gap-3 text-sm text-white/70">
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs">Trending this week</span>
                {m.rating > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Star size={13} className="fill-lb-green text-lb-green" />
                    {m.rating.toFixed(1)}
                  </span>
                )}
                {m.year && <span>{m.year}</span>}
              </p>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{m.title}</h2>
              <p className="mt-3 line-clamp-3 max-w-xl text-sm leading-relaxed text-white/80 md:text-base">{m.overview}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button tabIndex={active ? 0 : -1} onClick={() => openTrailer(m)} className="btn btn-primary">
                  <Play size={15} className="fill-current" /> Watch Trailer
                </button>
                <Link tabIndex={active ? 0 : -1} href={`/movie/${m.id}`} className="btn btn-ghost">
                  View details
                </Link>
              </div>
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <div className="absolute bottom-5 right-5 z-10 flex items-center gap-3 md:bottom-8 md:right-8">
          <div className="hidden items-center gap-1.5 sm:flex">
            {movies.map((m, idx) => (
              <button
                key={m.id}
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => go(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${idx === i ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"}`}
              />
            ))}
          </div>
          <button aria-label="Previous slide" onClick={() => go(i - 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur transition hover:bg-white/25">
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Next slide" onClick={() => go(i + 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur transition hover:bg-white/25">
            <ChevronRight size={18} />
          </button>
        </div>
      )}

     {trailerFor && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/80 p-4 backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && closeTrailer()}
          role="dialog"
          aria-modal="true"
          aria-label={`${trailerFor.title} trailer`}
        >
          <div className="w-full max-w-4xl text-[#ffffff]">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold">{trailerFor.title}</p>
              <button onClick={closeTrailer} aria-label="Close trailer" className="rounded-full p-1.5 hover:bg-[#ffffff]/15">
                <X size={20} />
              </button>
            </div>
            <div className="aspect-video overflow-hidden rounded-2xl bg-[#000000]">
              {trailerState === "ready" && trailerKey ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&rel=0`}
                  title={`${trailerFor.title} trailer`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#ffffff]/70">
                  {trailerState === "loading" ? "Loading trailer..." : "No trailer available for this film."}
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}