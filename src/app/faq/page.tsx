import FaqAccordion from "@/components/home/FaqAccordion";
import { FAQ } from "@/lib/faq";

export const metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Frequently asked questions</h1>
        <p className="mt-2 text-white/60">Quick answers about logging films, reviews, lists and more.</p>
      </div>
      <FaqAccordion items={FAQ} />
    </div>
  );
}