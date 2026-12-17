import Link from "next/link";
import { Logo } from "./TopBar";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/genre/28", label: "Genres" },
      { href: "/lists", label: "Lists" },
      { href: "/ai", label: "Ask AI" },
    ],
  },
  {
    title: "Your space",
    links: [
      { href: "/diary", label: "Diary" },
      { href: "/watchlist", label: "Watchlist" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "Help",
    links: [{ href: "/faq", label: "FAQ" }],
  },
];

export default function Footer() {
  return (
        <footer className="mt-4 border-t border-white/10 px-4 pb-28 pt-10 md:px-8">
      <div className="grid gap-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-white/60">Your life in film. Log what you watch, rate it, and find what to watch next.</p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-3 text-sm font-semibold">{c.title}</p>
            <ul className="space-y-2 text-sm text-white/60">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="transition hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-10 space-y-1 border-t border-white/10 pt-5 text-xs text-white/40">
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data is provided by JustWatch via TMDB.</p>
        <p>&copy; {new Date().getFullYear()} Cinelog. All film posters and images belong to their respective owners.</p>
      </div>
    </footer>
  );
}