"use client";

import { useEffect } from "react";
import { useManifoldStore } from "@/lib/store";
import { loadDataset } from "@/lib/data/loader";

export function useDataset() {
  const activeDataset = useManifoldStore((s) => s.activeDataset);
  const loadedDatasets = useManifoldStore((s) => s.loadedDatasets);
  const setLoadedDataset = useManifoldStore((s) => s.setLoadedDataset);
  const setLoading = useManifoldStore((s) => s.setLoading);

  useEffect(() => {
    if (loadedDatasets[activeDataset]) {
      setLoading(false, 1);
      return;
    }

    let cancelled = false;
    setLoading(true, 0);

    loadDataset(activeDataset, (progress) => {
      if (!cancelled) {
        setLoading(true, progress);
      }
    })
      .then((dataset) => {
        if (!cancelled) {
          setLoadedDataset(activeDataset, dataset);
          setLoading(false, 1);
        }
      })
      .catch((err) => {
        console.error("Failed to load dataset:", err);
        if (!cancelled) {
          setLoading(false, 0);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeDataset, loadedDatasets, setLoadedDataset, setLoading]);

  return loadedDatasets[activeDataset] ?? null;
}
