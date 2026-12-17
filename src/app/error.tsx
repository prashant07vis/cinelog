"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="glass mx-auto max-w-xl p-6">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="mt-2 text-sm text-white/70">{error.message}</p>
      <button onClick={reset} className="btn btn-primary mt-4">
        Try again
      </button>
    </div>
  );
}
