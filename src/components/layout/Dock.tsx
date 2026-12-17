"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { isActive, useNavItems } from "./Sidebar";

const RANGE = 130; // px of mouse distance that affects an icon
const GROW = 0.4; // max extra scale (1.4x)

/** macOS-style floating dock: icons grow as the mouse gets close. Desktop only. */
export default function Dock() {
  const path = usePathname();
  const items = useNavItems();
  const refs = useRef<(HTMLElement | null)[]>([]);

  function onMove(e: React.MouseEvent) {
    refs.current.forEach((el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      const f = Math.max(0, 1 - d / RANGE);
      el.style.transform = `scale(${1 + GROW * f * f})`;
    });
  }

  function onLeave() {
    refs.current.forEach((el) => {
      if (el) el.style.transform = "scale(1)";
    });
  }

  const tile =
    "group relative flex h-11 w-11 origin-bottom items-center justify-center rounded-2xl border border-white/10 transition-transform duration-150 ease-out";
  const tip =
    "pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs font-medium text-black opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100";

  return (
    <nav
      aria-label="Main"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 items-end gap-3 rounded-3xl border border-white/15 bg-surface/70 px-3 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl md:flex"
    >
      {items.map(({ href, label, icon: Icon }, i) => (
        <Link
          key={label}
          href={href}
          ref={(el) => {
            refs.current[i] = el;
          }}
          aria-label={label}
          aria-current={isActive(path, href) ? "page" : undefined}
          className={cn(
            tile,
            isActive(path, href) ? "bg-white text-black" : "bg-white/[0.08] text-white/70 hover:text-white"
          )}
        >
          <span className={tip}>{label}</span>
          <Icon size={20} />
        </Link>
      ))}

      <span className="mb-1 h-8 w-px self-center bg-white/15" aria-hidden />

      <button
        ref={(el) => {
          refs.current[items.length] = el;
        }}
        onClick={() => window.dispatchEvent(new Event("cinelog:add-entry"))}
        aria-label="Add film entry"
        className={cn(tile, "border-transparent bg-white text-black")}
      >
        <span className={tip}>Add film entry</span>
        <Plus size={20} />
      </button>
    </nav>
  );
}