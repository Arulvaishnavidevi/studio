'use client'

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { ScaleIcon } from "@/components/icons";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [user, loading, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <ScaleIcon className="w-16 h-16 text-primary animate-pulse" />
      <p className="text-muted-foreground mt-4">Loading...</p>
    </div>
  );
}
