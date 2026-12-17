export interface MiniMovie {
  id: number;
  title: string;
  posterPath: string | null;
  year?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  username: string;
  photoURL: string | null;
  bio: string;
  top4: MiniMovie[];
  createdAt: number;
}

export interface Review {
  id: string;
  movieId: number;
  title: string;
  posterPath: string | null;
  year?: string;
  userId: string;
  userName: string;
  username: string;
  userPhoto: string | null;
  rating: number; // 0.5 - 5
  text: string;
  watchedOn: string; // YYYY-MM-DD
    spoiler: boolean;
  createdAt: number;
  updatedAt?: number;
}

export interface WatchlistItem extends MiniMovie {
  addedAt: number;
}

export interface MovieList {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  ownerName: string;
  isPublic: boolean;
  movies: MiniMovie[];
  createdAt: number;
}
