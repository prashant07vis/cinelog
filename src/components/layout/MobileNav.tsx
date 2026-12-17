"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isActive, useNavItems } from "./Sidebar";

export default function MobileNav() {
  const path = usePathname();
  const items = useNavItems().filter((i) => i.label !== "Genres");
  return (
   <nav className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-full border border-white/10 bg-surface/90 px-2 py-2 backdrop-blur-xl md:hidden"> 
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          key={label}
          href={href}
          aria-label={label}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full",
            isActive(path, href) ? "bg-white/90 text-black" : "text-white/60"
          )}
        >
          <Icon size={18} />
        </Link>
      ))}
    </nav>
  );
}
