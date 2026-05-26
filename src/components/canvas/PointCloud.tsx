"use client";

import { useRef, useMemo, useEffect, useCallback } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useManifoldStore } from "@/lib/store";
import { getClassColor, hexToRgb, ACCENT } from "@/lib/colors";
import type { LoadedDataset } from "@/lib/data/types";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

interface PointCloudProps {
  dataset: LoadedDataset;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  physicsPositions: Float32Array | null;
}

const POINT_SIZE = 0.015;
const HOVER_SCALE = 1.4;
const INTRO_DURATION = 1.5;

export function PointCloud({ dataset, controlsRef, physicsPositions }: PointCloudProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const colorRef = useRef<THREE.InstancedBufferAttribute>(null);
  const introProgressRef = useRef(0);
  const introStartTimeRef = useRef<number | null>(null);

  const hoveredId = useManifoldStore((s) => s.hoveredId);
  const selectedId = useManifoldStore((s) => s.selectedId);
  const setHoveredId = useManifoldStore((s) => s.setHoveredId);
  const setSelectedId = useManifoldStore((s) => s.setSelectedId);
  const isolatedClasses = useManifoldStore((s) => s.isolatedClasses);

  const pointCount = dataset.data.labels.length;

  const { basePositions, colors } = useMemo(() => {
    const positions = dataset.data.positions;
    const labels = dataset.data.labels;

    const basePos = new Float32Array(positions.length);
    for (let i = 0; i < positions.length; i++) {
      basePos[i] = positions[i];
    }

    const cols = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i++) {
      const label = labels[i];
      const [r, g, b] = hexToRgb(getClassColor(label));
      cols[i * 3] = r;
      cols[i * 3 + 1] = g;
      cols[i * 3 + 2] = b;
    }

    return { basePositions: basePos, colors: cols };
  }, [dataset, pointCount]);

  const currentPositions = useRef(new Float32Array(basePositions));

  useEffect(() => {
    currentPositions.current = new Float32Array(basePositions);
    introProgressRef.current = 0;
    introStartTimeRef.current = null;
  }, [basePositions]);

  useEffect(() => {
    if (physicsPositions && introProgressRef.current >= 1) {
      currentPositions.current.set(physicsPositions);
    }
  }, [physicsPositions]);

  const tempObject = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const accentRgb = useMemo(() => hexToRgb(ACCENT), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < pointCount; i++) {
      const idx = i * 3;
      tempObject.position.set(
        basePositions[idx],
        basePositions[idx + 1],
        basePositions[idx + 2]
      );
      tempObject.scale.setScalar(1);
      tempObject.updateMatrix();
      mesh.setMatrixAt(i, tempObject.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [basePositions, pointCount, tempObject]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const colorAttr = colorRef.current;
    if (!mesh || !colorAttr) return;

    if (introStartTimeRef.current === null) {
      introStartTimeRef.current = performance.now() / 1000;
    }

    const elapsed = performance.now() / 1000 - introStartTimeRef.current;
    introProgressRef.current = Math.min(elapsed / INTRO_DURATION, 1);
    const introT = easeOutCubic(introProgressRef.current);

    const hasIsolation = isolatedClasses.size > 0;

    for (let i = 0; i < pointCount; i++) {
      const idx = i * 3;
      const isHovered = hoveredId === i;
      const isSelected = selectedId === i;
      const label = dataset.data.labels[i];
      const isIsolated = hasIsolation && !isolatedClasses.has(label);

      const staggerDelay = (i / pointCount) * 0.3;
      const pointT = Math.max(0, Math.min(1, (introT - staggerDelay) / (1 - 0.3)));

      const targetX = currentPositions.current[idx];
      const targetY = currentPositions.current[idx + 1];
      const targetZ = currentPositions.current[idx + 2];

      tempObject.position.set(
        targetX * pointT,
        targetY * pointT,
        targetZ * pointT
      );

      const scale = (isHovered || isSelected ? HOVER_SCALE : 1) * pointT;
      tempObject.scale.setScalar(Math.max(0.01, scale));
      tempObject.updateMatrix();
      mesh.setMatrixAt(i, tempObject.matrix);

      if (isHovered || isSelected) {
        colorAttr.setXYZ(i, accentRgb[0], accentRgb[1], accentRgb[2]);
      } else {
        const baseR = colors[idx];
        const baseG = colors[idx + 1];
        const baseB = colors[idx + 2];

        if (isIsolated) {
          colorAttr.setXYZ(i, baseR * 0.3, baseG * 0.3, baseB * 0.3);
        } else {
          colorAttr.setXYZ(i, baseR, baseG, baseB);
        }
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
    colorAttr.needsUpdate = true;
  });

  function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  const lastHoverTimeRef = useRef(0);
  const HOVER_THROTTLE_MS = 16;

  const handlePointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      const now = performance.now();
      if (now - lastHoverTimeRef.current < HOVER_THROTTLE_MS) return;
      lastHoverTimeRef.current = now;

      e.stopPropagation();
      if (e.instanceId !== undefined) {
        setHoveredId(e.instanceId);
      }
    },
    [setHoveredId]
  );

  const handlePointerOut = useCallback(() => {
    setHoveredId(null);
  }, [setHoveredId]);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (e.instanceId !== undefined) {
        setSelectedId(e.instanceId);

        if (controlsRef.current) {
          const idx = e.instanceId * 3;
          const pos = currentPositions.current;
          const target = new THREE.Vector3(pos[idx], pos[idx + 1], pos[idx + 2]);
          controlsRef.current.target.copy(target);
        }
      }
    },
    [setSelectedId, controlsRef]
  );

  const handleMissed = useCallback(() => {
    setSelectedId(null);
  }, [setSelectedId]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, pointCount]}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
      onPointerMissed={handleMissed}
      frustumCulled={false}
    >
      <octahedronGeometry args={[POINT_SIZE, 0]} />
      <meshStandardMaterial
        vertexColors
        roughness={0.4}
        metalness={0.2}
        emissive="#000000"
        emissiveIntensity={0}
      />
      <instancedBufferAttribute
        ref={colorRef}
        attach="geometry-attributes-color"
        args={[colors, 3]}
      />
    </instancedMesh>
  );
}
