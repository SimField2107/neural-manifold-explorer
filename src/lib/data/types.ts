export type DatasetId = "mnist" | "cifar10" | "newsgroups";

export interface DatasetMeta {
  id: DatasetId;
  name: string;
  description: string;
  hasImages: boolean;
  pointCount: number;
}

export interface DatasetData {
  positions: Float32Array;
  labels: Uint8Array;
  neighbors: Uint16Array;
  classNames: string[];
  texts?: string[];
}

export interface LoadedDataset {
  meta: DatasetMeta;
  data: DatasetData;
  spriteAtlas: HTMLImageElement | null;
  spriteGridSize: number;
}

export const DATASET_METAS: Record<DatasetId, DatasetMeta> = {
  mnist: {
    id: "mnist",
    name: "MNIST",
    description: "Handwritten digits (0-9)",
    hasImages: true,
    pointCount: 5000,
  },
  cifar10: {
    id: "cifar10",
    name: "CIFAR-10",
    description: "Natural images across 10 categories",
    hasImages: true,
    pointCount: 5000,
  },
  newsgroups: {
    id: "newsgroups",
    name: "20-Newsgroups",
    description: "Text posts across discussion topics",
    hasImages: false,
    pointCount: 5000,
  },
};
