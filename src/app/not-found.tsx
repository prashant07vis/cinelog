import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass mx-auto max-w-xl p-6 text-center">
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-white/70">That film or page doesn&apos;t exist.</p>
      <Link href="/" className="btn btn-primary mt-4">
        Back home
      </Link>
    </div>
  );
}
