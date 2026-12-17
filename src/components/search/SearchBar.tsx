"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { img, yearOf } from "@/lib/utils";
import type { MovieSummary, Paged } from "@/types/tmdb";

export default function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<MovieSummary[]>([]);
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(q.trim(), 350);
    const box = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (debounced.length < 2) {
      setResults([]);
      return;
    }
    const ctrl = new AbortController();
    fetch(`/api/tmdb/search/movie?query=${encodeURIComponent(debounced)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Paged<MovieSummary>>) : null))
      .then((d) => d && setResults(d.results.slice(0, 6)))
      .catch(() => {});
    return () => ctrl.abort();
  }, [debounced]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

    useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form ref={box} onSubmit={submit} className="relative w-full" role="search">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50" />
            <input
        ref={inputRef}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder="Search films...  ( / )"
        className="w-full rounded-full border border-white/10 bg-white/[0.06] py-2.5 pl-10 pr-12 text-sm placeholder:text-white/40 focus:border-white/30 focus:outline-none sm:pr-28"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-white/90 sm:px-4"
      >
        <span className="hidden sm:inline">Search</span>
        <ArrowRight size={14} className="sm:hidden" />
      </button>
      {open && results.length > 0 && (
        <ul className="glass absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden bg-surface/95 p-1.5">
          {results.map((m) => (
            <li key={m.id}>
              <Link
                href={`/movie/${m.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-2xl p-2 hover:bg-white/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.poster_path ? <img src={img(m.poster_path, "w92")!} alt="" className="h-12 w-8 rounded object-cover" /> : <div className="h-12 w-8 rounded bg-white/10" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{m.title}</span>
                  <span className="text-xs text-white/50">{yearOf(m.release_date)}</span>
                </span>
              </Link>
            </li>
          ))}
          <li>
            <button type="submit" className="w-full rounded-2xl p-2 text-left text-xs text-white/60 hover:bg-white/10">
              See all results for &quot;{q.trim()}&quot;
            </button>
          </li>
        </ul>
      )}
    </form>
  );
}
