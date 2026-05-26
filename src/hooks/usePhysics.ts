"use client";

import { useEffect, useRef, useCallback } from "react";
import { useManifoldStore, useCurrentDataset } from "@/lib/store";

export function usePhysics(
  onPositionsUpdate: (positions: Float32Array) => void
) {
  const workerRef = useRef<Worker | null>(null);
  const dataset = useCurrentDataset();
  const physics = useManifoldStore((s) => s.physics);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const worker = new Worker(
      new URL("../lib/physics/worker.ts", import.meta.url),
      { type: "module" }
    );

    worker.onmessage = (e) => {
      if (e.data.type === "positions") {
        onPositionsUpdate(e.data.positions);
      }
    };

    workerRef.current = worker;

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [onPositionsUpdate]);

  useEffect(() => {
    const worker = workerRef.current;
    if (!worker || !dataset) return;

    worker.postMessage({
      type: "init",
      positions: dataset.data.positions,
      labels: dataset.data.labels,
    });
  }, [dataset]);

  useEffect(() => {
    const worker = workerRef.current;
    if (!worker) return;

    worker.postMessage({
      type: "params",
      params: {
        kAnchor: physics.kAnchor,
        kRepel: physics.kRepel,
        kAttract: physics.kAttract,
      },
    });
  }, [physics.kAnchor, physics.kRepel, physics.kAttract]);

  useEffect(() => {
    const worker = workerRef.current;
    if (!worker) return;

    if (physics.enabled) {
      worker.postMessage({ type: "start" });
    } else {
      worker.postMessage({ type: "stop" });
    }
  }, [physics.enabled]);

  const reset = useCallback(() => {
    const worker = workerRef.current;
    if (!worker) return;
    worker.postMessage({ type: "reset" });
  }, []);

  return { reset };
}
