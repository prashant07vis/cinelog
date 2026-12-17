"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import MovieCard from "@/components/movie/MovieCard";
import type { MovieSummary } from "@/types/tmdb";

const EXAMPLES = [
  "A dark but cute animated movie like Coraline",
  "Mind-bending sci-fi with a great twist",
  "Feel-good Hindi comedies for a family night",
  "Slow, beautiful period dramas like Sense and Sensibility",
];

interface Pick {
  movie: MovieSummary;
  reason: string;
}

export default function AiPage() {
  const [prompt, setPrompt] = useState("");
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function ask(text = prompt) {
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    setPicks(null);
    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setPicks(data.results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Sparkles size={22} className="text-lb-blue" /> Ask AI
        </h1>
        <p className="mt-1 text-white/60">Describe what you feel like watching. Suggestions are matched against TMDB so you can open each film.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="flex max-w-2xl gap-2"
      >
        <input value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={500} placeholder="e.g. a cozy mystery set in a small town" className="field" />
        <button disabled={busy || !prompt.trim()} className="btn btn-primary shrink-0">
          {busy ? "Thinking..." : "Suggest films"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => {
              setPrompt(ex);
              ask(ex);
            }}
            className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-white/75 hover:bg-white/15"
          >
            {ex}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {picks && picks.length === 0 && <p className="text-white/60">No matches found. Try describing it differently.</p>}
      {picks && picks.length > 0 && (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {picks.map((p) => (
            <div key={p.movie.id}>
              <MovieCard movie={p.movie} />
              <p className="mt-1 text-xs leading-snug text-white/60">{p.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
