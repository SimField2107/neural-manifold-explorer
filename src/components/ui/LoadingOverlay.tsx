"use client";

import { useManifoldStore } from "@/lib/store";

export function LoadingOverlay() {
  const isLoading = useManifoldStore((s) => s.isLoading);
  const progress = useManifoldStore((s) => s.loadingProgress);

  if (!isLoading) return null;

  return (
    <div className="absolute inset-0 bg-background/90 flex flex-col items-center justify-center z-50">
      <div className="text-lg font-semibold mb-4">Loading Dataset...</div>
      <div className="w-64 h-1 bg-panel-border rounded-full overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <div className="mt-2 text-sm text-muted font-mono">
        {(progress * 100).toFixed(0)}%
      </div>
    </div>
  );
}
