"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, GizmoHelper, GizmoViewport, Grid } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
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
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={0.5} />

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
          cellColor="#1f2227"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#2a2e35"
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
          axisColors={["#e07a5f", "#81b29a", "#a8dadc"]}
          labelColor="#e8e8e8"
        />
      </GizmoHelper>

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.6}
          luminanceSmoothing={0.9}
          intensity={0.4}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}
