export type NewsCategory = "Bollywood" | "Hollywood";

export interface NewsItem {
  id: string;
  title: string;
  link: string;
  summary: string;
  image: string | null;
  date: string; // ISO, "" if unknown
  source: string;
  label: string; // e.g. "Variety - Film News"
  category: NewsCategory;
}

interface Feed {
  source: string;
  section: string;
  category: NewsCategory;
  url: string;
}

const FEEDS: Feed[] = [
  { source: "Variety", section: "Film News", category: "Hollywood", url: "https://variety.com/v/film/news/feed/" },
  { source: "The Hollywood Reporter", section: "Movie News", category: "Hollywood", url: "https://www.hollywoodreporter.com/c/movies/feed/" },
  { source: "Bollywood Hungama", section: "Bollywood News", category: "Bollywood", url: "https://www.bollywoodhungama.com/rss/news.xml" },
];

/** Optional extra feeds from .env.local: NEWS_EXTRA_FEEDS="Name|Bollywood|https://site/feed;Name2|Hollywood|https://site2/feed" */
function extraFeeds(): Feed[] {
  const raw = process.env.NEWS_EXTRA_FEEDS;
  if (!raw) return [];
  return raw
    .split(";")
    .map((part) => part.trim().split("|").map((s) => s.trim()))
    .filter((p) => p.length === 3 && (p[1] === "Bollywood" || p[1] === "Hollywood") && /^https?:\/\//.test(p[2]))
    .map((p) => ({ source: p[0], section: `${p[1]} News`, category: p[1] as NewsCategory, url: p[2] }));
}

/* ---------- tiny RSS parser (no dependencies) ---------- */

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c",
  hellip: "\u2026", ndash: "\u2013", mdash: "\u2014",
};

function codePoint(n: number, fallback: string) {
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : fallback;
}

function decode(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => codePoint(parseInt(h, 16), m))
    .replace(/&#(\d+);/g, (m, d) => codePoint(Number(d), m))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

const unwrap = (s: string) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");

function plain(s: string) {
  return decode(unwrap(s)).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function tag(block: string, name: string) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
}

function httpsUrl(raw: string | undefined) {
  if (!raw) return null;
  let u = decode(unwrap(raw)).trim();
  if (u.startsWith("//")) u = "https:" + u;
  try {
    const url = new URL(u);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function findImage(block: string) {
  const media =
    block.match(/<media:content[^>]*\burl=["']([^"']+)["']/i)?.[1] ??
    block.match(/<media:thumbnail[^>]*\burl=["']([^"']+)["']/i)?.[1];
  if (httpsUrl(media)) return httpsUrl(media);

  const enc = block.match(/<enclosure[^>]*>/i)?.[0];
  if (enc && (/type=["']image/i.test(enc) || !/type=/i.test(enc))) {
    const u = httpsUrl(enc.match(/\burl=["']([^"']+)["']/i)?.[1]);
    if (u) return u;
  }

  const html = decode(unwrap(tag(block, "content:encoded") || tag(block, "description")));
  return httpsUrl(html.match(/<img[^>]*\bsrc=["']([^"']+)["']/i)?.[1]);
}

function truncate(s: string, n: number) {
  return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + "\u2026";
}

export function parseRss(xml: string, feed: Feed): NewsItem[] {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  const out: NewsItem[] = [];
  for (const block of blocks) {
    const title = plain(tag(block, "title"));
    const linkRaw = plain(tag(block, "link"));
    let link = "";
    try {
      const u = new URL(linkRaw);
      if (u.protocol === "https:" || u.protocol === "http:") link = u.toString();
    } catch {
      link = "";
    }
    if (!title || !link) continue;

    const d = new Date(plain(tag(block, "pubDate") || tag(block, "dc:date")));
    out.push({
      id: link,
      title,
      link,
      summary: truncate(plain(tag(block, "description")), 190),
      image: findImage(block),
      date: Number.isNaN(d.getTime()) ? "" : d.toISOString(),
      source: feed.source,
      label: `${feed.source} - ${feed.section}`,
      category: feed.category,
    });
  }
  return out;
}

async function fetchFeed(feed: Feed): Promise<NewsItem[]> {
  try {
    const res = await fetch(feed.url, {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; CinelogBot/1.0)",
        accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
      signal: AbortSignal.timeout(7000),
      next: { revalidate: 1800 },
    });
    if (!res.ok) return [];
    return parseRss(await res.text(), feed).slice(0, 12);
  } catch {
    return [];
  }
}

const time = (i: NewsItem) => (i.date ? Date.parse(i.date) : 0);

/** Latest film news from Hollywood and Bollywood feeds, interleaved so both are always mixed. */
export async function getNews(): Promise<NewsItem[]> {
  const lists = await Promise.all([...FEEDS, ...extraFeeds()].map(fetchFeed));
  const seen = new Set<string>();
  const all = lists.flat().filter((i) => !seen.has(i.id) && seen.add(i.id));

  const byDate = (c: NewsCategory) => all.filter((i) => i.category === c).sort((a, b) => time(b) - time(a));
  const bolly = byDate("Bollywood");
  const holly = byDate("Hollywood");

  const out: NewsItem[] = [];
  for (let i = 0; i < Math.max(bolly.length, holly.length); i++) {
    const pair = [holly[i], bolly[i]].filter(Boolean) as NewsItem[];
    pair.sort((a, b) => time(b) - time(a));
    out.push(...pair);
  }
  return out.slice(0, 30);
}