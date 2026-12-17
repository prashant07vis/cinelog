"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { isInWatchlist, toggleWatchlist } from "@/lib/firestore/watchlist";
import type { MiniMovie } from "@/types/firebase";

export function useWatchlist(movie: MiniMovie) {
  const { user } = useAuth();
  const [inList, setInList] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) {
      setInList(false);
      return;
    }
    isInWatchlist(user.uid, movie.id).then(setInList).catch(() => {});
  }, [user, movie.id]);

  const toggle = useCallback(async () => {
    if (!user) return false;
    setBusy(true);
    try {
      const next = await toggleWatchlist(user.uid, movie, inList);
      setInList(next);
      return next;
    } finally {
      setBusy(false);
    }
  }, [user, movie, inList]);

  return { inList, busy, toggle };
}
