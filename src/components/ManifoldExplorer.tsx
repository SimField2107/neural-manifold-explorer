"use client";

import { Suspense, useCallback, useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Scene } from "./canvas/Scene";
import { HUD } from "./ui/HUD";
import { DatasetSwitcher } from "./ui/DatasetSwitcher";
import { PhysicsPanel } from "./ui/PhysicsPanel";
import { InspectorPanel } from "./ui/InspectorPanel";
import { Legend } from "./ui/Legend";
import { LoadingOverlay } from "./ui/LoadingOverlay";
import { useDataset } from "@/hooks/useDataset";
import { useFps } from "@/hooks/useFps";
import { usePhysics } from "@/hooks/usePhysics";
import { useManifoldStore } from "@/lib/store";

export function ManifoldExplorer() {
  useDataset();
  const { fps, tick } = useFps();
  const setSelectedId = useManifoldStore((s) => s.setSelectedId);
  const clearIsolatedClasses = useManifoldStore((s) => s.clearIsolatedClasses);
  const [physicsPositions, setPhysicsPositions] = useState<Float32Array | null>(
    null
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
        clearIsolatedClasses();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setSelectedId, clearIsolatedClasses]);

  const handlePositionsUpdate = useCallback((positions: Float32Array) => {
    setPhysicsPositions(new Float32Array(positions));
  }, []);

  const { reset: resetPhysics } = usePhysics(handlePositionsUpdate);

  const handleSelectNeighbor = useCallback(
    (index: number) => {
      setSelectedId(index);
    },
    [setSelectedId]
  );

  return (
    <div className="relative w-full h-screen">
      <Canvas
        camera={{ position: [0, 0, 3], fov: 50 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        dpr={[1, 2]}
        onCreated={({ gl }) => {
          gl.setClearColor("#0b0c0e");
        }}
      >
        <Suspense fallback={null}>
          <Scene onFrame={tick} physicsPositions={physicsPositions} />
        </Suspense>
      </Canvas>

      <HUD fps={fps} />
      <DatasetSwitcher />
      <PhysicsPanel onReset={resetPhysics} />
      <InspectorPanel onSelectNeighbor={handleSelectNeighbor} />
      <Legend />
      <LoadingOverlay />
    </div>
  );
}
