import { create } from "zustand";
import type { DatasetId, LoadedDataset } from "./data/types";

export interface PhysicsParams {
  enabled: boolean;
  kAnchor: number;
  kRepel: number;
  kAttract: number;
}

interface ManifoldState {
  activeDataset: DatasetId;
  loadedDatasets: Partial<Record<DatasetId, LoadedDataset>>;
  isLoading: boolean;
  loadingProgress: number;

  hoveredId: number | null;
  selectedId: number | null;
  isolatedClasses: Set<number>;

  physics: PhysicsParams;

  autoRotate: boolean;
  showGrid: boolean;

  setActiveDataset: (id: DatasetId) => void;
  setLoadedDataset: (id: DatasetId, dataset: LoadedDataset) => void;
  setLoading: (loading: boolean, progress?: number) => void;

  setHoveredId: (id: number | null) => void;
  setSelectedId: (id: number | null) => void;
  toggleIsolatedClass: (classIndex: number) => void;
  clearIsolatedClasses: () => void;

  setPhysicsEnabled: (enabled: boolean) => void;
  setPhysicsParam: (key: keyof Omit<PhysicsParams, "enabled">, value: number) => void;
  resetPhysics: () => void;

  setAutoRotate: (enabled: boolean) => void;
  setShowGrid: (enabled: boolean) => void;
}

const DEFAULT_PHYSICS: PhysicsParams = {
  enabled: false,
  kAnchor: 0.5,
  kRepel: 0.3,
  kAttract: 0.4,
};

export const useManifoldStore = create<ManifoldState>((set) => ({
  activeDataset: "mnist",
  loadedDatasets: {},
  isLoading: true,
  loadingProgress: 0,

  hoveredId: null,
  selectedId: null,
  isolatedClasses: new Set(),

  physics: { ...DEFAULT_PHYSICS },

  autoRotate: false,
  showGrid: true,

  setActiveDataset: (id) => set({ activeDataset: id, selectedId: null, hoveredId: null }),

  setLoadedDataset: (id, dataset) =>
    set((state) => ({
      loadedDatasets: { ...state.loadedDatasets, [id]: dataset },
    })),

  setLoading: (isLoading, progress) =>
    set({ isLoading, loadingProgress: progress ?? 0 }),

  setHoveredId: (hoveredId) => set({ hoveredId }),

  setSelectedId: (selectedId) => set({ selectedId }),

  toggleIsolatedClass: (classIndex) =>
    set((state) => {
      const newSet = new Set(state.isolatedClasses);
      if (newSet.has(classIndex)) {
        newSet.delete(classIndex);
      } else {
        newSet.add(classIndex);
      }
      return { isolatedClasses: newSet };
    }),

  clearIsolatedClasses: () => set({ isolatedClasses: new Set() }),

  setPhysicsEnabled: (enabled) =>
    set((state) => ({ physics: { ...state.physics, enabled } })),

  setPhysicsParam: (key, value) =>
    set((state) => ({ physics: { ...state.physics, [key]: value } })),

  resetPhysics: () => set({ physics: { ...DEFAULT_PHYSICS } }),

  setAutoRotate: (autoRotate) => set({ autoRotate }),
  setShowGrid: (showGrid) => set({ showGrid }),
}));

export function useCurrentDataset(): LoadedDataset | null {
  const activeDataset = useManifoldStore((s) => s.activeDataset);
  const loadedDatasets = useManifoldStore((s) => s.loadedDatasets);
  return loadedDatasets[activeDataset] ?? null;
}
