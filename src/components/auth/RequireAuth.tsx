"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export default function RequireAuth({ children, what }: { children: React.ReactNode; what: string }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="text-sm text-white/50">Loading...</p>;
  if (!user)
    return (
      <div className="glass mx-auto max-w-md p-6 text-center">
        <p className="text-white/80">Sign in to see {what}.</p>
        <Link href="/login" className="btn btn-primary mt-4">
          Sign in
        </Link>
      </div>
    );
  return <>{children}</>;
}
