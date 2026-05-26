"use client";

import { useManifoldStore } from "@/lib/store";
import { Panel, SliderRow } from "./Panel";

interface PhysicsPanelProps {
  onReset?: () => void;
}

export function PhysicsPanel({ onReset }: PhysicsPanelProps) {
  const physics = useManifoldStore((s) => s.physics);
  const setPhysicsEnabled = useManifoldStore((s) => s.setPhysicsEnabled);
  const setPhysicsParam = useManifoldStore((s) => s.setPhysicsParam);
  const resetPhysicsStore = useManifoldStore((s) => s.resetPhysics);

  const handleReset = () => {
    resetPhysicsStore();
    onReset?.();
  };

  return (
    <Panel title="Physics Simulation" className="absolute left-4 top-20 w-56">
      <div className="space-y-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={physics.enabled}
            onChange={(e) => setPhysicsEnabled(e.target.checked)}
            className="w-4 h-4 rounded border-panel-border bg-surface accent-accent"
          />
          <span className="text-sm">Enable Physics</span>
        </label>

        <div className={physics.enabled ? "" : "opacity-50 pointer-events-none"}>
          <SliderRow
            label="Anchor"
            value={physics.kAnchor}
            onChange={(v) => setPhysicsParam("kAnchor", v)}
          />
          <SliderRow
            label="Repel"
            value={physics.kRepel}
            onChange={(v) => setPhysicsParam("kRepel", v)}
          />
          <SliderRow
            label="Attract"
            value={physics.kAttract}
            onChange={(v) => setPhysicsParam("kAttract", v)}
          />
        </div>

        <button
          onClick={handleReset}
          className="w-full px-3 py-1.5 text-sm font-medium rounded-md
                     bg-surface border border-panel-border text-muted
                     hover:text-foreground hover:border-accent/50 transition-colors"
        >
          Reset to Projection
        </button>
      </div>
    </Panel>
  );
}
