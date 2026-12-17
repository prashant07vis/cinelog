"use client";

import { ListPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { addMovieToList, getMyLists } from "@/lib/firestore/lists";
import type { MiniMovie, MovieList } from "@/types/firebase";

export default function AddToListMenu({ movie }: { movie: MiniMovie }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState<MovieList[] | null>(null);
  const [msg, setMsg] = useState("");

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && user) setLists(await getMyLists(user.uid).catch(() => []));
  }

  async function add(list: MovieList) {
    await addMovieToList(list, movie);
    setMsg(`Added to ${list.title}`);
    setOpen(false);
    setTimeout(() => setMsg(""), 2500);
  }

  return (
    <div className="relative">
      <button onClick={toggle} className="btn btn-ghost">
        <ListPlus size={16} /> Add to list
      </button>
      {msg && <span className="ml-2 text-xs text-lb-green">{msg}</span>}
      {open && (
        <div className="glass absolute left-0 top-full z-30 mt-2 w-60 bg-surface/95 p-2">
          {lists === null ? (
            <p className="p-2 text-sm text-white/50">Loading...</p>
          ) : lists.length === 0 ? (
            <p className="p-2 text-sm text-white/60">
              No lists yet. <Link href="/lists" className="text-lb-blue hover:underline">Create one</Link>
            </p>
          ) : (
            lists.map((l) => (
              <button key={l.id} onClick={() => add(l)} className="block w-full truncate rounded-xl px-3 py-2 text-left text-sm hover:bg-white/10">
                {l.title} <span className="text-white/40">({l.movies.length})</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
