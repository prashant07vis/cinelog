import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import type { MiniMovie, MovieList, UserProfile } from "@/types/firebase";

export async function createList(
  owner: UserProfile,
  data: { title: string; description: string; isPublic: boolean }
) {
  const { db } = getFirebase();
  const payload = {
    title: data.title.trim(),
    description: data.description.trim(),
    isPublic: data.isPublic,
    ownerId: owner.uid,
    ownerName: owner.displayName,
    movies: [] as MiniMovie[],
    createdAt: Date.now(),
  };
  const ref = await addDoc(collection(db, "lists"), payload);
  return { id: ref.id, ...payload } as MovieList;
}

export async function getMyLists(uid: string) {
  const { db } = getFirebase();
  const snap = await getDocs(query(collection(db, "lists"), where("ownerId", "==", uid)));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }) as MovieList)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function getPublicLists(n = 20) {
  const { db } = getFirebase();
  const snap = await getDocs(
    query(collection(db, "lists"), where("isPublic", "==", true), limit(n))
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }) as MovieList)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function getList(id: string) {
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, "lists", id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as MovieList) : null;
}

export async function addMovieToList(list: MovieList, movie: MiniMovie) {
  if (list.movies.some((m) => m.id === movie.id)) return list.movies;
  const { db } = getFirebase();
  const movies = [...list.movies, { ...movie, year: movie.year ?? "" }];
  await updateDoc(doc(db, "lists", list.id), { movies });
  return movies;
}

export async function removeMovieFromList(list: MovieList, movieId: number) {
  const { db } = getFirebase();
  const movies = list.movies.filter((m) => m.id !== movieId);
  await updateDoc(doc(db, "lists", list.id), { movies });
  return movies;
}

export async function deleteList(id: string) {
  const { db } = getFirebase();
  await deleteDoc(doc(db, "lists", id));
}
