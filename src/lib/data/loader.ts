import type { DatasetId, DatasetData, LoadedDataset } from "./types";
import { DATASET_METAS } from "./types";

interface RawDatasetJSON {
  positions: number[];
  labels: number[];
  neighbors: number[];
  classNames: string[];
}

const datasetCache = new Map<DatasetId, LoadedDataset>();

export async function loadDataset(
  id: DatasetId,
  onProgress?: (progress: number) => void
): Promise<LoadedDataset> {
  const cached = datasetCache.get(id);
  if (cached) {
    onProgress?.(1);
    return cached;
  }

  const meta = DATASET_METAS[id];
  onProgress?.(0.1);

  const jsonResponse = await fetch(`/data/${id}.json`);
  if (!jsonResponse.ok) {
    throw new Error(`Failed to load dataset ${id}: ${jsonResponse.statusText}`);
  }

  const raw: RawDatasetJSON = await jsonResponse.json();
  onProgress?.(0.5);

  const data: DatasetData = {
    positions: new Float32Array(raw.positions),
    labels: new Uint8Array(raw.labels),
    neighbors: new Uint16Array(raw.neighbors),
    classNames: raw.classNames,
  };

  if (id === "newsgroups") {
    const textsResponse = await fetch(`/data/newsgroups_texts.json`);
    if (textsResponse.ok) {
      data.texts = await textsResponse.json();
    }
  }

  onProgress?.(0.7);

  let spriteAtlas: HTMLImageElement | null = null;
  let spriteGridSize = 0;

  if (meta.hasImages) {
    spriteAtlas = await loadImage(`/data/${id}.png`);
    const tilesPerRow = Math.ceil(Math.sqrt(meta.pointCount));
    spriteGridSize = tilesPerRow;
  }

  onProgress?.(1);

  const loaded: LoadedDataset = {
    meta,
    data,
    spriteAtlas,
    spriteGridSize,
  };

  datasetCache.set(id, loaded);
  return loaded;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function getPointCount(dataset: LoadedDataset): number {
  return dataset.data.labels.length;
}

export function getPosition(
  dataset: LoadedDataset,
  index: number
): [number, number, number] {
  const p = dataset.data.positions;
  const i = index * 3;
  return [p[i], p[i + 1], p[i + 2]];
}

export function getNeighbors(dataset: LoadedDataset, index: number): number[] {
  const k = 10;
  const start = index * k;
  const neighbors: number[] = [];
  for (let i = 0; i < k; i++) {
    neighbors.push(dataset.data.neighbors[start + i]);
  }
  return neighbors;
}

export function getSpriteUV(
  dataset: LoadedDataset,
  index: number
): { u: number; v: number; size: number } {
  const gridSize = dataset.spriteGridSize;
  if (gridSize === 0) return { u: 0, v: 0, size: 1 };

  const col = index % gridSize;
  const row = Math.floor(index / gridSize);
  const size = 1 / gridSize;

  return {
    u: col * size,
    v: 1 - (row + 1) * size,
    size,
  };
}
