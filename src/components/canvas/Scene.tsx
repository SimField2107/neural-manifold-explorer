"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls, GizmoHelper, GizmoViewport, Grid } from "@react-three/drei";
import { PointCloud } from "./PointCloud";
import { useManifoldStore, useCurrentDataset } from "@/lib/store";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

interface SceneProps {
  onFrame?: () => void;
  physicsPositions: Float32Array | null;
}

export function Scene({ onFrame, physicsPositions }: SceneProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const autoRotate = useManifoldStore((s) => s.autoRotate);
  const showGrid = useManifoldStore((s) => s.showGrid);
  const dataset = useCurrentDataset();

  useFrame(() => {
    onFrame?.();
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 8, 3]} intensity={0.6} />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        minDistance={0.5}
        maxDistance={10}
        autoRotate={autoRotate}
        autoRotateSpeed={0.5}
      />

      {showGrid && (
        <Grid
          args={[10, 10]}
          position={[0, -1.5, 0]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#3a7ca5"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#1f2937"
          fadeDistance={8}
          fadeStrength={1}
          followCamera={false}
        />
      )}

      {dataset && (
        <PointCloud
          dataset={dataset}
          controlsRef={controlsRef}
          physicsPositions={physicsPositions}
        />
      )}

      <GizmoHelper alignment="bottom-left" margin={[60, 60]}>
        <GizmoViewport
          axisColors={["#3a7ca5", "#5B6F3E", "#c25450"]}
          labelColor="#1f2937"
        />
      </GizmoHelper>
    </>
  );
}
