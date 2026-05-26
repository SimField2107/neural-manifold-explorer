"use client";

import { useManifoldStore, useCurrentDataset } from "@/lib/store";
import { getClassColor } from "@/lib/colors";

export function Legend() {
  const dataset = useCurrentDataset();
  const isolatedClasses = useManifoldStore((s) => s.isolatedClasses);
  const toggleIsolatedClass = useManifoldStore((s) => s.toggleIsolatedClass);
  const clearIsolatedClasses = useManifoldStore((s) => s.clearIsolatedClasses);

  if (!dataset) return null;

  const classNames = dataset.data.classNames;
  const hasIsolation = isolatedClasses.size > 0;

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-panel backdrop-blur-sm border border-panel-border rounded-lg p-2">
      {classNames.map((name, index) => {
        const color = getClassColor(index);
        const isIsolated = isolatedClasses.has(index);
        const isDimmed = hasIsolation && !isIsolated;

        return (
          <button
            key={index}
            onClick={() => toggleIsolatedClass(index)}
            className={`
              flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium
              transition-all
              ${isDimmed ? "opacity-40" : ""}
              ${isIsolated ? "bg-surface ring-1 ring-accent/50" : "hover:bg-surface"}
            `}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="hidden sm:inline">{name}</span>
            <span className="sm:hidden">{index}</span>
          </button>
        );
      })}

      {hasIsolation && (
        <button
          onClick={clearIsolatedClasses}
          className="ml-2 px-2 py-1 text-xs text-muted hover:text-foreground"
        >
          Clear
        </button>
      )}
    </div>
  );
}
