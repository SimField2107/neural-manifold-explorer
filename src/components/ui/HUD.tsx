"use client";

import { useManifoldStore, useCurrentDataset } from "@/lib/store";
import { DATASET_METAS } from "@/lib/data/types";
import { getPointCount } from "@/lib/data/loader";

interface HUDProps {
  fps: number;
}

export function HUD({ fps }: HUDProps) {
  const activeDataset = useManifoldStore((s) => s.activeDataset);
  const dataset = useCurrentDataset();
  const meta = DATASET_METAS[activeDataset];

  const pointCount = dataset ? getPointCount(dataset) : 0;

  return (
    <div className="absolute top-0 left-0 right-0 p-4 flex items-start justify-between pointer-events-none">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">
          NEURAL MANIFOLD EXPLORER
        </h1>
        <div className="flex items-center gap-3 mt-1 text-sm text-muted">
          <span>{meta.name}</span>
          <span className="text-panel-border">|</span>
          <span className="font-mono tabular-nums">{pointCount.toLocaleString()} pts</span>
          <span className="text-panel-border">|</span>
          <span>UMAP / 3D</span>
        </div>
      </div>

      <div className="text-right">
        <div className="font-mono text-sm tabular-nums">
          <span className={fps < 30 ? "text-red-400" : fps < 50 ? "text-yellow-400" : "text-accent"}>
            {fps.toFixed(0)}
          </span>
          <span className="text-muted ml-1">FPS</span>
        </div>
      </div>
    </div>
  );
}
