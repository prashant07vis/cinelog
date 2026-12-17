"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import LoginButton from "@/components/auth/LoginButton";
import Modal from "@/components/ui/Modal";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { img, toMini, yearOf } from "@/lib/utils";
import type { MiniMovie } from "@/types/firebase";
import type { MovieSummary, Paged } from "@/types/tmdb";
import ReviewForm from "./ReviewForm";

export default function AddFilmEntryModal({
  open,
  onClose,
  movie,
}: {
  open: boolean;
  onClose: () => void;
  movie?: MiniMovie;
}) {
  const { user, loading } = useAuth();
  const [picked, setPicked] = useState<MiniMovie | null>(movie ?? null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<MovieSummary[]>([]);
  const debounced = useDebounce(q.trim(), 350);

  useEffect(() => {
    if (open) setPicked(movie ?? null);
  }, [open, movie]);

  useEffect(() => {
    if (debounced.length < 2) {
      setResults([]);
      return;
    }
    const ctrl = new AbortController();
    fetch(`/api/tmdb/search/movie?query=${encodeURIComponent(debounced)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Paged<MovieSummary>>) : null))
      .then((d) => d && setResults(d.results.slice(0, 7)))
      .catch(() => {});
    return () => ctrl.abort();
  }, [debounced]);

  function close() {
    setQ("");
    setResults([]);
    onClose();
  }

  return (
    <Modal open={open} onClose={close} title="Add film entry">
      {loading ? (
        <p className="text-sm text-white/60">Loading...</p>
      ) : !user ? (
        <div className="space-y-4">
          <p className="text-sm text-white/70">Sign in to log films, rate them and write reviews.</p>
          <LoginButton />
        </div>
      ) : picked ? (
        <div className="space-y-3">
          {!movie && (
            <button onClick={() => setPicked(null)} className="text-xs text-lb-blue hover:underline">
              Pick a different film
            </button>
          )}
          <ReviewForm movie={picked} onSaved={close} />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a film" className="field pl-10" />
          </div>
          <ul className="space-y-1">
            {results.map((m) => (
              <li key={m.id}>
                <button onClick={() => setPicked(toMini(m))} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {m.poster_path ? <img src={img(m.poster_path, "w92")!} alt="" className="h-14 w-10 rounded object-cover" /> : <div className="h-14 w-10 rounded bg-white/10" />}
                  <span>
                    <span className="block text-sm font-medium">{m.title}</span>
                    <span className="text-xs text-white/50">{yearOf(m.release_date)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {debounced.length >= 2 && results.length === 0 && <p className="text-sm text-white/50">No films found.</p>}
        </div>
      )}
    </Modal>
  );
}
