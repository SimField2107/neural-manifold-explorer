"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Scene } from "../canvas/Scene";
import { LeaderLine } from "../canvas/LeaderLine";
import { InspectorCard } from "../ui/InspectorCard";
import { useCurrentDataset, useManifoldStore } from "@/lib/store";
import { PAPER_LIGHT } from "@/lib/colors";

interface FigureSectionProps {
  physicsPositions: Float32Array | null;
  onFrame: () => void;
  onReset: () => void;
}

export function FigureSection({
  physicsPositions,
  onFrame,
  onReset,
}: FigureSectionProps) {
  const dataset = useCurrentDataset();
  const pointCount = dataset?.data.labels.length ?? 0;

  return (
    <section className="px-8 py-6 max-w-6xl mx-auto">
      <h2 className="text-xs font-semibold tracking-widest text-ink-soft uppercase mb-4">
        § 2 · Figure 1
      </h2>

      <div className="grid grid-cols-[1fr_280px] gap-6">
        <div className="relative">
          <div
            className="relative hairline bg-paper-light"
            style={{ height: "65vh" }}
          >
            <DraftingMarks />
            <Canvas
              camera={{ position: [0, 0, 3], fov: 50 }}
              gl={{
                antialias: true,
                alpha: false,
                powerPreference: "high-performance",
              }}
              dpr={[1, 2]}
              onCreated={({ gl }) => {
                gl.setClearColor(PAPER_LIGHT);
              }}
            >
              <Suspense fallback={null}>
                <Scene onFrame={onFrame} physicsPositions={physicsPositions} />
                <LeaderLine />
              </Suspense>
            </Canvas>
            <DimensionTicks />
          </div>

          <figcaption className="mt-3 text-sm text-ink-soft">
            <span className="font-semibold">Fig. 1</span> — UMAP projection of{" "}
            {dataset?.meta.name ?? "dataset"} embeddings,{" "}
            <span className="font-mono">n={pointCount.toLocaleString()}</span>.
            <span className="ml-4 text-xs text-ink-soft/70">
              drag · right-drag · scroll
            </span>
          </figcaption>
        </div>

        <div className="space-y-4">
          <PhysicsControls onReset={onReset} />
          <InspectorCard />
        </div>
      </div>
    </section>
  );
}

function DraftingMarks() {
  const markClass = "absolute w-3 h-3 border-cyan pointer-events-none";
  return (
    <>
      <div className={`${markClass} top-0 left-0 border-t border-l`} />
      <div className={`${markClass} top-0 right-0 border-t border-r`} />
      <div className={`${markClass} bottom-0 left-0 border-b border-l`} />
      <div className={`${markClass} bottom-0 right-0 border-b border-r`} />
    </>
  );
}

function DimensionTicks() {
  const ticks = ["+1.0", "0.0", "-1.0"];
  return (
    <>
      <div className="absolute right-2 top-0 bottom-0 flex flex-col justify-between py-4 pointer-events-none">
        {ticks.map((t) => (
          <span key={t} className="text-[10px] font-mono text-cyan">
            {t}
          </span>
        ))}
      </div>
      <div className="absolute bottom-2 left-0 right-0 flex justify-between px-4 pointer-events-none">
        {ticks.map((t) => (
          <span key={t} className="text-[10px] font-mono text-cyan">
            {t}
          </span>
        ))}
      </div>
    </>
  );
}

function PhysicsControls({ onReset }: { onReset: () => void }) {
  const physics = useManifoldStore((s) => s.physics);
  const setPhysicsEnabled = useManifoldStore((s) => s.setPhysicsEnabled);
  const setPhysicsParam = useManifoldStore((s) => s.setPhysicsParam);
  const resetPhysicsStore = useManifoldStore((s) => s.resetPhysics);

  const handleReset = () => {
    resetPhysicsStore();
    onReset();
  };

  return (
    <div className="p-4 hairline bg-paper">
      <h3 className="text-xs font-semibold tracking-widest text-ink-soft uppercase mb-3">
        Physics Simulation
      </h3>

      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input
          type="checkbox"
          checked={physics.enabled}
          onChange={(e) => setPhysicsEnabled(e.target.checked)}
          className="w-4 h-4 accent-oxblood"
        />
        <span className="text-sm">Enable</span>
      </label>

      <div className={physics.enabled ? "" : "opacity-40 pointer-events-none"}>
        <SliderRow
          label="k_anchor"
          value={physics.kAnchor}
          onChange={(v) => setPhysicsParam("kAnchor", v)}
        />
        <SliderRow
          label="k_repel"
          value={physics.kRepel}
          onChange={(v) => setPhysicsParam("kRepel", v)}
        />
        <SliderRow
          label="k_attract"
          value={physics.kAttract}
          onChange={(v) => setPhysicsParam("kAttract", v)}
        />
      </div>

      <button
        onClick={handleReset}
        className="mt-4 w-full py-1.5 text-sm font-medium hairline text-ink-soft
                   hover:text-ink hover:border-oxblood transition-colors"
      >
        Reset to Projection
      </button>
    </div>
  );
}

function SliderRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-mono text-ink-soft">{label}</span>
        <span className="font-mono text-oxblood">{value.toFixed(2)}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono text-ink-soft">0.00</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="flex-1"
        />
        <span className="text-[10px] font-mono text-ink-soft">1.00</span>
      </div>
    </div>
  );
}
