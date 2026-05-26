"use client";

import { useManifoldStore } from "@/lib/store";
import { DatasetId, DATASET_METAS } from "@/lib/data/types";

const DATASETS: DatasetId[] = ["mnist", "cifar10", "newsgroups"];

export function DatasetSwitcher() {
  const activeDataset = useManifoldStore((s) => s.activeDataset);
  const setActiveDataset = useManifoldStore((s) => s.setActiveDataset);

  return (
    <div className="absolute top-4 right-4 flex gap-1 bg-panel backdrop-blur-sm border border-panel-border rounded-lg p-1">
      {DATASETS.map((id) => {
        const meta = DATASET_METAS[id];
        const isActive = activeDataset === id;

        return (
          <button
            key={id}
            onClick={() => setActiveDataset(id)}
            className={`
              px-3 py-1.5 text-sm font-medium rounded-md transition-colors
              ${
                isActive
                  ? "bg-accent/20 text-accent"
                  : "text-muted hover:text-foreground hover:bg-surface"
              }
            `}
          >
            {meta.name}
          </button>
        );
      })}
    </div>
  );
}
