"use client";

import { BookOpen, Bookmark, Clapperboard, Home, ListVideo, LogIn, Sparkles, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export function useNavItems() {
  const { profile } = useAuth();
  return [
    { href: "/", label: "Home", icon: Home },
    { href: "/diary", label: "Diary", icon: BookOpen },
    { href: "/watchlist", label: "Watchlist", icon: Bookmark },
    { href: "/lists", label: "Lists", icon: ListVideo },
    { href: "/genre/28", label: "Genres", icon: Clapperboard },
    { href: "/ai", label: "Ask AI", icon: Sparkles },
    { href: profile ? `/user/${profile.username}` : "/login", label: "Profile", icon: User },
  ];
}

export function isActive(path: string, href: string) {
  if (href === "/") return path === "/";
  const base = "/" + href.split("/")[1];
  return path === href || path.startsWith(base + "/") || path === base;
}

export default function Sidebar() {
  const path = usePathname();
  const items = useNavItems();
  const { profile, user, loading } = useAuth();

  return (
        <aside className="sticky top-0 hidden h-screen w-[72px] shrink-0 flex-col items-center justify-between border-r border-white/10 py-6 md:flex">
      <nav className="flex flex-col items-center gap-3">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            title={label}
            aria-label={label}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full transition",
              isActive(path, href)
                ? "bg-white/90 text-black"
                : "text-white/50 hover:bg-white/10 hover:text-white"
            )}
          >
            <Icon size={19} />
          </Link>
        ))}
      </nav>
      <div className="flex flex-col items-center gap-3">
        {!loading && !user ? (
          <Link href="/login" title="Sign in" aria-label="Sign in" className="flex h-11 w-11 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
            <LogIn size={19} />
          </Link>
        ) : (
          profile && (
            <Link href={`/user/${profile.username}`} title={profile.displayName}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {profile.photoURL ? <img src={profile.photoURL} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm">{profile.displayName[0]}</span>}
            </Link>
          )
        )}
      </div>
    </aside>
  );
}
