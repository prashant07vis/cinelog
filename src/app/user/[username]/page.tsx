"use client";

import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { LogOut, Pencil, Plus, Search, Share2, Star, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import ListCard from "@/components/lists/ListCard";
import { Avatar } from "@/components/reviews/ReviewCard";
import RatingDistribution from "@/components/reviews/RatingDistribution";
import Modal from "@/components/ui/Modal";
import { useAuth } from "@/hooks/useAuth";
import { getFirebase, isFirebaseConfigured } from "@/lib/firebase";
import { getReviewsByUser } from "@/lib/firestore/reviews";
import { followCounts, getProfileByUsername, isFollowing, saveTop4, setFollow, updateProfile } from "@/lib/firestore/users";
import { getWatchlist } from "@/lib/firestore/watchlist";
import { onReviewsChanged } from "@/lib/reviewEvents";
import { img } from "@/lib/utils";
import type { MiniMovie, MovieList, Review, UserProfile, WatchlistItem } from "@/types/firebase";

type Tab = "diary" | "watchlist" | "lists";
type Popup = "edit" | "pick" | "followers" | "following" | null;

function Poster({ path, title }: { path: string | null; title: string }) {
  return (
    <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-white/10 transition group-hover:-translate-y-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {path ? <img src={img(path, "w342")!} alt={title} loading="lazy" className="h-full w-full object-cover" /> : <p className="p-2 text-xs">{title}</p>}
    </div>
  );
}

async function getPeople(uid: string, kind: "followers" | "following") {
  const { db } = getFirebase();
  const [match, pick] = kind === "followers" ? ["followingId", "followerId"] : ["followerId", "followingId"];
  const snap = await getDocs(query(collection(db, "follows"), where(match, "==", uid)));
  const users = await Promise.all(snap.docs.map((d) => getDoc(doc(db, "users", d.data()[pick] as string))));
  return users.filter((u) => u.exists()).map((u) => u.data() as UserProfile);
}

async function getLists(uid: string, own: boolean) {
  const { db } = getFirebase();
  const filters = [where("ownerId", "==", uid), ...(own ? [] : [where("isPublic", "==", true)])];
  const snap = await getDocs(query(collection(db, "lists"), ...filters));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MovieList).sort((a, b) => b.createdAt - a.createdAt);
}

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const router = useRouter();
  const { user, refreshProfile, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [lists, setLists] = useState<MovieList[]>([]);
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  const [following, setFollowing] = useState(false);
  const [people, setPeople] = useState<UserProfile[] | null>(null);
  const [tab, setTab] = useState<Tab>("diary");
  const [popup, setPopup] = useState<Popup>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"date" | "rating">("date");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [copied, setCopied] = useState(false);

  const own = !!profile && user?.uid === profile.uid;

  const load = useCallback(async () => {
    if (!isFirebaseConfigured) return setProfile(null);
    try {
      const p = await getProfileByUsername(username);
      setProfile(p);
      if (!p) return;
      const [r, c] = await Promise.all([getReviewsByUser(p.uid), followCounts(p.uid)]);
      setReviews(r);
      setCounts(c);
    } catch {
      setProfile(null);
    }
  }, [username]);

  useEffect(() => {
    setPopup(null);
    setTab("diary");
    setFollowing(false);
    load();
    return onReviewsChanged(() => void load());
  }, [load]);

  useEffect(() => {
    if (!profile) return;
    getLists(profile.uid, own).then(setLists).catch(() => setLists([]));
    if (own) getWatchlist(profile.uid).then(setWatchlist).catch(() => setWatchlist([]));
    else if (user) isFollowing(user.uid, profile.uid).then(setFollowing).catch(() => {});
  }, [profile, own, user]);

  if (profile === undefined) return <p className="text-sm text-white/50">Loading...</p>;
  if (profile === null) return <p className="text-white/60">No user found with that name.</p>;

  const top4 = profile.top4 ?? [];
  const year = String(new Date().getFullYear());
  const stats = [
    ["Films logged", reviews.length],
    ["This year", reviews.filter((r) => r.watchedOn?.startsWith(year)).length],
    ["Average rating", reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(2) : "-"],
    ["Watchlist", own ? watchlist.length : "Private"],
  ];
  const cover = top4[0]?.posterPath ?? reviews[0]?.posterPath ?? null;
  const shown = reviews
    .filter((r) => r.title.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (sort === "rating" ? b.rating - a.rating : 0));
  const choices = new Map<number, MiniMovie>();
  reviews.forEach((r) => choices.set(r.movieId, { id: r.movieId, title: r.title, posterPath: r.posterPath, year: r.year ?? "" }));
  watchlist.forEach((w) => choices.set(w.id, { id: w.id, title: w.title, posterPath: w.posterPath, year: w.year ?? "" }));
  top4.forEach((m) => choices.delete(m.id));

  async function changeTop4(next: MiniMovie[]) {
    await saveTop4(profile!.uid, next);
    setProfile({ ...profile!, top4: next });
    setPopup(null);
  }

  function toggleFav(r: Review) {
    const has = top4.some((m) => m.id === r.movieId);
    if (!has && top4.length >= 4) return;
    changeTop4(has ? top4.filter((m) => m.id !== r.movieId) : [...top4, { id: r.movieId, title: r.title, posterPath: r.posterPath, year: r.year ?? "" }]);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const data = { displayName: name.trim(), bio: bio.trim() };
    if (!data.displayName) return;
    await updateProfile(profile!.uid, data);
    setProfile({ ...profile!, ...data });
    setPopup(null);
    refreshProfile();
  }

  async function toggleFollow() {
    if (!user) return router.push("/login");
    await setFollow(user.uid, profile!.uid, !following);
    setFollowing(!following);
    setCounts((c) => ({ ...c, followers: c.followers + (following ? -1 : 1) }));
  }

  function showPeople(kind: "followers" | "following") {
    setPeople(null);
    setPopup(kind);
    getPeople(profile!.uid, kind).then(setPeople).catch(() => setPeople([]));
  }

  async function share() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const tabs: Tab[] = own ? ["diary", "watchlist", "lists"] : ["diary", "lists"];
  const grid = "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8";

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.05]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cover && <img src={img(cover, "w780")!} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />}
        <div className="relative flex flex-col items-center gap-4 bg-gradient-to-t from-[#0b0d11] to-transparent p-6 text-center md:flex-row md:text-left">
          <div className="rounded-full bg-gradient-to-br from-lb-orange via-lb-green to-lb-blue p-1">
            <Avatar src={profile.photoURL} name={profile.displayName} size={104} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold">{profile.displayName}</h1>
            <p className="text-sm text-white/50">@{profile.username}</p>
            {profile.bio && <p className="mt-2 text-sm text-white/80">{profile.bio}</p>}
            <div className="mt-2 flex justify-center gap-4 text-sm md:justify-start">
              {(["followers", "following"] as const).map((k) => (
                <button key={k} onClick={() => showPeople(k)} className="hover:underline">
                  <b>{counts[k]}</b> <span className="text-white/60">{k}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {own ? (
              <button onClick={() => { setName(profile.displayName); setBio(profile.bio); setPopup("edit"); }} className="btn btn-primary">
                <Pencil size={15} /> Edit profile
              </button>
            ) : (
              <button onClick={toggleFollow} className={following ? "btn btn-ghost" : "btn btn-primary"}>{following ? "Following" : "Follow"}</button>
            )}
            <button onClick={share} className="btn btn-ghost"><Share2 size={15} /> {copied ? "Link copied" : "Share"}</button>
            {own && (
              <button onClick={async () => { await signOut(); router.push("/"); }} className="btn btn-ghost text-red-300">
                <LogOut size={15} /> Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="glass p-4">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-white/50">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="glass p-4">
          <h2 className="mb-3 font-semibold">Top 4 favorites</h2>
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => {
              const m = top4[i];
              if (!m)
                return (
                  <button key={i} disabled={!own} onClick={() => setPopup("pick")} aria-label="Add favorite" className="flex aspect-[2/3] items-center justify-center rounded-2xl border border-dashed border-white/20 text-white/40 hover:bg-white/5">
                    {own && <Plus size={20} />}
                  </button>
                );
              return (
                <div key={m.id} className="group relative">
                  <Link href={`/movie/${m.id}`} title={m.title}><Poster path={m.posterPath} title={m.title} /></Link>
                  {own && (
                    <button onClick={() => changeTop4(top4.filter((x) => x.id !== m.id))} aria-label={`Remove ${m.title}`} className="absolute right-1 top-1 rounded-full bg-black/70 p-1">
                      <X size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
        <section className="glass p-4">
          <h2 className="mb-3 font-semibold">Ratings</h2>
          <RatingDistribution reviews={reviews} />
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm capitalize ${tab === t ? "bg-white text-black" : "bg-white/[0.06] text-white/70"}`}>
              {t}
            </button>
          ))}
          {tab === "diary" && (
            <div className="ml-auto flex gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search diary" className="field pl-8" />
              </div>
              <select value={sort} onChange={(e) => setSort(e.target.value as "date" | "rating")} className="field w-auto bg-[#14171d]">
                <option value="date">Newest</option>
                <option value="rating">Top rated</option>
              </select>
            </div>
          )}
        </div>

        {tab === "diary" && (shown.length ? (
          <div className={grid}>
            {shown.map((r) => {
              const fav = top4.some((m) => m.id === r.movieId);
              return (
                <div key={r.id} className="group relative">
                  <Link href={`/movie/${r.movieId}`} title={r.title}>
                    <Poster path={r.posterPath} title={r.title} />
                    <p className="mt-1 text-center text-xs text-lb-green">{r.rating}/5</p>
                  </Link>
                  {own && (
                    <button onClick={() => toggleFav(r)} aria-label={fav ? "Remove from favorites" : "Add to favorites"} className="absolute right-1 top-1 rounded-full bg-black/70 p-1">
                      <Star size={13} className={fav ? "fill-lb-orange text-lb-orange" : "text-white"} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : <p className="text-sm text-white/50">No films found.</p>)}

        {tab === "watchlist" && own && (watchlist.length ? (
          <div className={grid}>
            {watchlist.map((m) => <Link key={m.id} href={`/movie/${m.id}`} title={m.title} className="group"><Poster path={m.posterPath} title={m.title} /></Link>)}
          </div>
        ) : <p className="text-sm text-white/50">Your watchlist is empty.</p>)}

        {tab === "lists" && (lists.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{lists.map((l) => <ListCard key={l.id} list={l} />)}</div>
        ) : <p className="text-sm text-white/50">No lists yet.</p>)}
      </section>

      <Modal open={popup === "edit"} onClose={() => setPopup(null)} title="Edit profile">
        <form onSubmit={saveProfile} className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} placeholder="Name" className="field" />
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} rows={3} placeholder="Bio" className="field resize-none" />
          <button disabled={!name.trim()} className="btn btn-primary">Save</button>
        </form>
      </Modal>

      <Modal open={popup === "pick"} onClose={() => setPopup(null)} title="Pick a favorite">
        {choices.size ? (
          <div className="grid grid-cols-4 gap-2">
            {[...choices.values()].map((m) => (
              <button key={m.id} onClick={() => changeTop4([...top4, m].slice(0, 4))} title={m.title} className="group"><Poster path={m.posterPath} title={m.title} /></button>
            ))}
          </div>
        ) : <p className="text-sm text-white/60">Log a film or add one to your watchlist first.</p>}
      </Modal>

      <Modal open={popup === "followers" || popup === "following"} onClose={() => setPopup(null)} title={popup === "following" ? "Following" : "Followers"}>
        {people === null ? <p className="text-sm text-white/60">Loading...</p> : people.length === 0 ? <p className="text-sm text-white/60">Nobody yet.</p> : (
          <ul className="space-y-1">
            {people.map((p) => (
              <li key={p.uid}>
                <Link href={`/user/${p.username}`} onClick={() => setPopup(null)} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-white/10">
                  <Avatar src={p.photoURL} name={p.displayName} /> {p.displayName}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}