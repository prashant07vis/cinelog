import { getNews } from "@/lib/news";
import NewsBoard from "./NewsBoard";

/** Server component: fetches live headlines, renders nothing if every feed is unreachable. */
export default async function NewsSection() {
  const items = await getNews();
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="news-heading" className="mx-auto w-full max-w-[1600px] px-4 pb-8 pt-6 md:px-8">
      <h2 id="news-heading" className="mb-5 flex items-center gap-3 text-2xl font-bold tracking-tight">
        <span className="h-7 w-1.5 rounded-full bg-lb-orange" aria-hidden />
        Top news
      </h2>
      <NewsBoard items={items} />
    </section>
  );
}