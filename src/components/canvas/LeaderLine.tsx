"use client";

import { useRef, useEffect, useState } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useManifoldStore, useCurrentDataset } from "@/lib/store";

export function LeaderLine() {
  const { camera, size } = useThree();
  const selectedId = useManifoldStore((s) => s.selectedId);
  const dataset = useCurrentDataset();
  const [screenPos, setScreenPos] = useState<{ x: number; y: number } | null>(null);

  useFrame(() => {
    if (selectedId === null || !dataset) {
      setScreenPos(null);
      return;
    }

    const idx = selectedId * 3;
    const positions = dataset.data.positions;
    const worldPos = new THREE.Vector3(
      positions[idx],
      positions[idx + 1],
      positions[idx + 2]
    );

    const projected = worldPos.clone().project(camera);
    const x = ((projected.x + 1) / 2) * size.width;
    const y = ((-projected.y + 1) / 2) * size.height;

    setScreenPos({ x, y });
  });

  if (!screenPos || selectedId === null || !dataset) return null;

  const label = dataset.data.labels[selectedId];
  const className = dataset.data.classNames[label];

  const endX = Math.min(screenPos.x + 80, size.width - 100);
  const endY = Math.max(screenPos.y - 40, 30);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <svg className="absolute inset-0 w-full h-full">
        <line
          x1={screenPos.x}
          y1={screenPos.y}
          x2={endX}
          y2={endY}
          stroke="#c25450"
          strokeWidth="1"
          strokeDasharray="4 2"
        />
        <circle cx={screenPos.x} cy={screenPos.y} r="3" fill="#c25450" />
      </svg>
      <div
        className="absolute bg-paper border border-oxblood px-2 py-1 text-xs font-mono text-ink"
        style={{
          left: endX + 4,
          top: endY - 10,
        }}
      >
        #{selectedId} · {className}
      </div>
    </div>
  );
}
