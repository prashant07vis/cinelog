"use client";

import { LogIn, LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import AddFilmEntryModal from "@/components/reviews/AddFilmEntryModal";
import SearchBar from "@/components/search/SearchBar";
import { useAuth } from "@/hooks/useAuth";
import ThemeToggle from "./ThemeToggle";

const GRADIENT =
  "bg-gradient-to-r from-lb-orange via-lb-green to-lb-blue bg-clip-text font-extrabold tracking-tight text-transparent [.light_&]:from-orange-600 [.light_&]:via-emerald-600 [.light_&]:to-sky-600";

/** compact = one-line header logo. Default = big stacked logo (used in the footer). */
export function Logo({ compact = false }: { compact?: boolean }) {
  const dot = compact ? "h-5 w-5" : "h-8 w-8";
  return (
    <Link
      href="/"
      className={compact ? "group flex shrink-0 items-center gap-2.5" : "group flex flex-col items-center leading-none"}
      aria-label="Cinelog home"
    >
      <span className={compact ? "flex -space-x-1.5" : "flex -space-x-2.5"}>
        <span className={`${dot} rounded-full bg-lb-orange transition duration-300 group-hover:-translate-y-1`} />
        <span className={`${dot} rounded-full bg-lb-green mix-blend-screen transition delay-75 duration-300 group-hover:-translate-y-1 [.light_&]:mix-blend-normal`} />
        <span className={`${dot} rounded-full bg-lb-blue mix-blend-screen transition delay-150 duration-300 group-hover:-translate-y-1 [.light_&]:mix-blend-normal`} />
      </span>
      <span
        className={`${GRADIENT} ${
          compact ? "hidden text-2xl leading-none sm:inline" : "mt-2 pb-0.5 text-3xl leading-tight md:text-4xl"
        }`}
      >
        Cinelog
      </span>
    </Link>
  );
}

export default function TopBar() {
  const [open, setOpen] = useState(false);
  const { user, profile, loading, signOut } = useAuth();

  // The dock's "+" button asks the header to open the entry modal.
  useEffect(() => {
    const onAdd = () => setOpen(true);
    window.addEventListener("cinelog:add-entry", onAdd);
    return () => window.removeEventListener("cinelog:add-entry", onAdd);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 md:px-8">
          <Logo compact />

          <div className="mx-auto w-full max-w-xl">
            <SearchBar />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90"
            >
              <Plus size={16} />
              <span className="hidden lg:inline">Add Film Entry</span>
              <span className="lg:hidden">Add</span>
            </button>

            {!loading && !user && (
              <Link
                href="/login"
                aria-label="Sign in"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 text-sm font-medium transition hover:bg-white/15"
              >
                <LogIn size={16} />
                <span className="hidden md:inline">Sign in</span>
              </Link>
            )}

            {profile && (
              <Link href={`/user/${profile.username}`} title={profile.displayName} className="shrink-0">
                {profile.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.photoURL} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm">
                    {profile.displayName[0]}
                  </span>
                )}
              </Link>
            )}

            {user && (
              <button
                onClick={() => signOut()}
                aria-label="Log out"
                title="Log out"
                className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/80 transition hover:bg-white/15 hover:text-white sm:flex"
              >
                <LogOut size={17} />
              </button>
            )}
          </div>
        </div>
      </header>
      <AddFilmEntryModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}