import type { User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { slugify } from "@/lib/utils";
import type { MiniMovie, UserProfile } from "@/types/firebase";

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const { db } = getFirebase();
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data() as UserProfile;

  const name = user.displayName || user.email?.split("@")[0] || "Film fan";
  const profile: UserProfile = {
    uid: user.uid,
    displayName: name,
    username: `${slugify(name)}-${user.uid.slice(0, 4).toLowerCase()}`,
    photoURL: user.photoURL,
    bio: "",
    top4: [],
    createdAt: Date.now(),
  };
  await setDoc(ref, profile);
  return profile;
}

export async function getProfileByUsername(username: string): Promise<UserProfile | null> {
  const { db } = getFirebase();
  const q = query(collection(db, "users"), where("username", "==", username), limit(1));
  const snap = await getDocs(q);
  return snap.empty ? null : (snap.docs[0].data() as UserProfile);
}

export async function updateProfile(
  uid: string,
  data: Partial<Pick<UserProfile, "bio" | "top4" | "displayName">>
) {
  const { db } = getFirebase();
  await updateDoc(doc(db, "users", uid), data);
}

export async function saveTop4(uid: string, top4: MiniMovie[]) {
  await updateProfile(uid, { top4: top4.slice(0, 4) });
}

/* ---------- follows ---------- */

export async function isFollowing(followerId: string, followingId: string) {
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, "follows", `${followerId}_${followingId}`));
  return snap.exists();
}

export async function setFollow(followerId: string, followingId: string, follow: boolean) {
  const { db } = getFirebase();
  const ref = doc(db, "follows", `${followerId}_${followingId}`);
  if (follow) await setDoc(ref, { followerId, followingId, createdAt: Date.now() });
  else await deleteDoc(ref);
}

export async function followCounts(uid: string) {
  const { db } = getFirebase();
  const col = collection(db, "follows");
  const [followers, following] = await Promise.all([
    getCountFromServer(query(col, where("followingId", "==", uid))),
    getCountFromServer(query(col, where("followerId", "==", uid))),
  ]);
  return { followers: followers.data().count, following: following.data().count };
}
