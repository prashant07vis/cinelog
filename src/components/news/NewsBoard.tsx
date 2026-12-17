"use client";

import { useMemo, useState } from "react";
import type { NewsItem } from "@/lib/news";

type Tab = "all" | "Bollywood" | "Hollywood";

const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "All news" },
  { key: "Bollywood", label: "Bollywood news" },
  { key: "Hollywood", label: "Hollywood news" },
];

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

function when(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dateFmt.format(d);
}

function Thumb({ item, className }: { item: NewsItem; className: string }) {
  return item.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" className={`${className} object-cover`} />
  ) : (
    <div className={`${className} flex items-center justify-center bg-white/10 text-xl font-semibold text-white/40`}>{item.source[0]}</div>
  );
}

function Meta({ item }: { item: NewsItem }) {
  return (
    <p className="mt-1.5 text-xs text-white/50">
      {when(item.date) && <span className="mr-2">{when(item.date)}</span>}
      {item.label}
    </p>
  );
}

export default function NewsBoard({ items }: { items: NewsItem[] }) {
  const [tab, setTab] = useState<Tab>("all");

  const list = useMemo(() => (tab === "all" ? items : items.filter((i) => i.category === tab)), [items, tab]);
  const counts = useMemo(
    () => ({
      all: items.length,
      Bollywood: items.filter((i) => i.category === "Bollywood").length,
      Hollywood: items.filter((i) => i.category === "Hollywood").length,
    }),
    [items]
  );

  const leadIdx = list.findIndex((i) => i.image);
  const lead = list[leadIdx >= 0 ? leadIdx : 0];
  const rest = list.filter((i) => i !== lead).slice(0, 4);
  const sources = [...new Set(items.map((i) => i.source))].join(", ");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-6">
        {!lead ? (
          <p className="text-sm text-white/50">No stories in this section right now.</p>
        ) : (
          <>
            <a href={lead.link} target="_blank" rel="noopener noreferrer" className="group flex gap-4">
              <Thumb item={lead} className="h-[168px] w-28 shrink-0 rounded-2xl border border-white/10" />
              <div className="min-w-0">
                <h3 className="text-lg font-semibold leading-snug group-hover:underline md:text-xl">{lead.title}</h3>
                {lead.summary && <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-white/70">{lead.summary}</p>}
                <Meta item={lead} />
              </div>
            </a>

            <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
              {rest.map((n) => (
                <a key={n.id} href={n.link} target="_blank" rel="noopener noreferrer" className="group flex gap-3">
                  <Thumb item={n} className="h-[112px] w-[76px] shrink-0 rounded-xl border border-white/10" />
                  <div className="min-w-0">
                    <h4 className="line-clamp-3 font-semibold leading-snug group-hover:underline">{n.title}</h4>
                    <Meta item={n} />
                  </div>
                </a>
              ))}
            </div>
          </>
        )}
      </div>

      <aside className="glass h-fit p-5">
        <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-white/80">MORE NEWS</p>
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-pressed={tab === t.key}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                tab === t.key
                  ? "border-white bg-white text-black"
                  : "border-white/25 text-white/80 hover:border-white/60 hover:text-white"
              }`}
            >
              {t.label} <span className="opacity-60">({counts[t.key]})</span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-white/40">
          Headlines from {sources}. Tap a story to read it on the publisher&apos;s site. Refreshes automatically every 30 minutes.
        </p>
      </aside>
    </div>
  );
}