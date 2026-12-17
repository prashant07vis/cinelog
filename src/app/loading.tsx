
import Skeleton from "@/components/ui/Skeleton";
import CineLogLoader from "@/components/ui/CineLogLoader";

export default function Loading() {
  return (
    <div className="space-y-6">
      <CineLogLoader />

      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3]" />
          ))}
        </div>
      </div>
    </div>
  );
}
