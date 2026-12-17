"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ListCard from "@/components/lists/ListCard";
import GlassCard from "@/components/ui/GlassCard";
import { useAuth } from "@/hooks/useAuth";
import { isFirebaseConfigured } from "@/lib/firebase";
import { createList, getMyLists, getPublicLists } from "@/lib/firestore/lists";
import type { MovieList } from "@/types/firebase";

export default function ListsPage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [mine, setMine] = useState<MovieList[]>([]);
  const [pub, setPub] = useState<MovieList[] | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured) return setPub([]);
    getPublicLists().then(setPub).catch(() => setPub([]));
  }, []);
  useEffect(() => {
    if (user) getMyLists(user.uid).then(setMine).catch(() => {});
    else setMine([]);
  }, [user]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !title.trim()) return;
    setBusy(true);
    try {
      const list = await createList(profile, { title, description, isPublic });
      router.push(`/lists/${list.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold">Lists</h1>

      {profile && (
        <GlassCard className="max-w-xl p-5">
          <h2 className="mb-3 font-semibold">Create a list</h2>
          <form onSubmit={create} className="space-y-3">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title, e.g. Weekend horror" maxLength={80} className="field" />
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (optional)" rows={2} maxLength={300} className="field resize-none" />
            <label className="flex items-center gap-2 text-sm text-white/70">
              <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-lb-green" />
              Anyone can see this list
            </label>
            <button disabled={busy || !title.trim()} className="btn btn-primary">
              {busy ? "Creating..." : "Create list"}
            </button>
          </form>
        </GlassCard>
      )}

      {mine.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Your lists</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{mine.map((l) => <ListCard key={l.id} list={l} />)}</div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold">Public lists</h2>
        {pub === null ? (
          <p className="text-sm text-white/50">Loading...</p>
        ) : pub.length === 0 ? (
          <p className="text-sm text-white/50">No public lists yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{pub.map((l) => <ListCard key={l.id} list={l} />)}</div>
        )}
      </section>
    </div>
  );
}
