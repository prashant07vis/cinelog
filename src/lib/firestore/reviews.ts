import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { notifyReviewsChanged } from "@/lib/reviewEvents";

import type { MiniMovie, Review, UserProfile } from "@/types/firebase";

export const reviewId = (uid: string, movieId: number) => `${uid}_${movieId}`;

export interface ReviewInput {
  rating: number;
  text: string;
  watchedOn: string;
  spoiler: boolean;
}

/** One review per user per movie - saving again updates it. */
export async function saveReview(profile: UserProfile, movie: MiniMovie, input: ReviewInput) {
  const { db } = getFirebase();
  const id = reviewId(profile.uid, movie.id);
    const ref = doc(db, "reviews", id);
  const old = await getDoc(ref);
  const now = Date.now();
  const review: Review = {
    id,
    movieId: movie.id,
    title: movie.title,
    posterPath: movie.posterPath,
    year: movie.year ?? "",
    userId: profile.uid,
    userName: profile.displayName,
    username: profile.username,
    userPhoto: profile.photoURL,
    rating: input.rating,
    text: input.text.trim(),
    watchedOn: input.watchedOn,
    spoiler: input.spoiler,
        createdAt: old.exists() ? (old.data() as Review).createdAt : now,
    updatedAt: now,
  };
  await setDoc(ref, review);
  notifyReviewsChanged();
  return review;
}

export async function deleteReview(uid: string, movieId: number) {
  const { db } = getFirebase();
    await deleteDoc(doc(db, "reviews", reviewId(uid, movieId)));
  notifyReviewsChanged();
}

export async function getUserReviewForMovie(uid: string, movieId: number) {
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, "reviews", reviewId(uid, movieId)));
  return snap.exists() ? (snap.data() as Review) : null;
}

export async function getRecentReviews(n = 12) {
  const { db } = getFirebase();
  const snap = await getDocs(
    query(collection(db, "reviews"), orderBy("createdAt", "desc"), limit(n))
  );
  return snap.docs.map((d) => d.data() as Review);
}

export async function getReviewsForMovie(movieId: number) {
  const { db } = getFirebase();
  const snap = await getDocs(query(collection(db, "reviews"), where("movieId", "==", movieId)));
  return snap.docs.map((d) => d.data() as Review).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getReviewsByUser(uid: string) {
  const { db } = getFirebase();
  const snap = await getDocs(query(collection(db, "reviews"), where("userId", "==", uid)));
  return snap.docs
    .map((d) => d.data() as Review)
    .sort((a, b) => (b.watchedOn || "").localeCompare(a.watchedOn || "") || b.createdAt - a.createdAt);
}
