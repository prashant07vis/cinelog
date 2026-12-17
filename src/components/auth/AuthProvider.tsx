
"use client";

import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithRedirect,
  signOut as fbSignOut,
  type User,
} from "firebase/auth";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getFirebase, isFirebaseConfigured } from "@/lib/firebase";
import { ensureUserProfile } from "@/lib/firestore/users";
import type { UserProfile } from "@/types/firebase";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  configured: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  profile: null,
  loading: true,
  configured: false,
  signIn: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const { auth } = getFirebase();

    return onAuthStateChanged(auth, async (u) => {
      setUser(u);

      if (u) {
        try {
          setProfile(await ensureUserProfile(u));
        } catch (e) {
          console.error("Could not load profile", e);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });
  }, []);

  const signIn = useCallback(async () => {
    const { auth } = getFirebase();
    await signInWithRedirect(auth, new GoogleAuthProvider());
  }, []);

  const signOut = useCallback(async () => {
    const { auth } = getFirebase();
    await fbSignOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) setProfile(await ensureUserProfile(user));
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      configured: isFirebaseConfigured,
      signIn,
      signOut,
      refreshProfile,
    }),
    [user, profile, loading, signIn, signOut, refreshProfile]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
