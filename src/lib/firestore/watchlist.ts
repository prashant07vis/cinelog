import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import type { MiniMovie, WatchlistItem } from "@/types/firebase";

export async function isInWatchlist(uid: string, movieId: number) {
  const { db } = getFirebase();
  return (await getDoc(doc(db, "users", uid, "watchlist", String(movieId)))).exists();
}

/** Returns true if the movie is in the watchlist after the toggle. */
export async function toggleWatchlist(uid: string, movie: MiniMovie, currentlyIn: boolean) {
  const { db } = getFirebase();
  const ref = doc(db, "users", uid, "watchlist", String(movie.id));
  if (currentlyIn) {
    await deleteDoc(ref);
    return false;
  }
  const item: WatchlistItem = { ...movie, year: movie.year ?? "", addedAt: Date.now() };
  await setDoc(ref, item);
  return true;
}

export async function getWatchlist(uid: string) {
  const { db } = getFirebase();
  const snap = await getDocs(collection(db, "users", uid, "watchlist"));
  return snap.docs.map((d) => d.data() as WatchlistItem).sort((a, b) => b.addedAt - a.addedAt);
}
