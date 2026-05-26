"use client";

import { useManifoldStore } from "@/lib/store";

export function LoadingBar() {
  const isLoading = useManifoldStore((s) => s.isLoading);
  const progress = useManifoldStore((s) => s.loadingProgress);

  if (!isLoading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 h-0.5 bg-cyan-soft z-50">
      <div
        className="h-full bg-cyan transition-all duration-300"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}
