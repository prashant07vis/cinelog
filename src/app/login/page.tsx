"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import LoginButton from "@/components/auth/LoginButton";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [user, loading, router]);

  return (
    <div className="glass mx-auto mt-10 max-w-md p-8 text-center">
      <h1 className="text-2xl font-bold">Sign in to Cinelog</h1>
      <p className="mb-6 mt-2 text-sm text-white/60">Log films, rate them, keep a diary and build lists.</p>
      <div className="flex justify-center">
        <LoginButton onDone={() => router.replace("/")} />
      </div>
    </div>
  );
}
