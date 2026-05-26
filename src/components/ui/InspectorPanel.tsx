"use client";

import { useManifoldStore, useCurrentDataset } from "@/lib/store";
import { getClassColor } from "@/lib/colors";
import { getNeighbors, getSpriteUV, getPosition } from "@/lib/data/loader";
import { Panel, PanelRow } from "./Panel";
import { useRef, useEffect } from "react";

interface InspectorPanelProps {
  onSelectNeighbor?: (index: number) => void;
}

export function InspectorPanel({ onSelectNeighbor }: InspectorPanelProps) {
  const selectedId = useManifoldStore((s) => s.selectedId);
  const setSelectedId = useManifoldStore((s) => s.setSelectedId);
  const dataset = useCurrentDataset();

  if (selectedId === null || !dataset) return null;

  const label = dataset.data.labels[selectedId];
  const className = dataset.data.classNames[label];
  const classColor = getClassColor(label);
  const neighbors = getNeighbors(dataset, selectedId).slice(0, 5);
  const position = getPosition(dataset, selectedId);
  const hasImages = dataset.meta.hasImages;
  const text = dataset.data.texts?.[selectedId];

  return (
    <Panel
      title={`Point #${selectedId}`}
      className="absolute right-4 top-20 w-64"
    >
      <div className="space-y-3">
        {hasImages && dataset.spriteAtlas && (
          <SpritePreview
            atlas={dataset.spriteAtlas}
            index={selectedId}
            gridSize={dataset.spriteGridSize}
          />
        )}

        {text && (
          <div className="p-2 bg-surface rounded text-xs leading-relaxed max-h-24 overflow-y-auto">
            {text.slice(0, 200)}
            {text.length > 200 && "..."}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: classColor }}
          />
          <span className="font-medium">{className}</span>
          <span className="text-muted text-sm">(class {label})</span>
        </div>

        <div className="text-xs text-muted font-mono">
          pos: [{position.map((p) => p.toFixed(2)).join(", ")}]
        </div>

        <div className="border-t border-panel-border pt-3">
          <h4 className="text-xs font-medium uppercase tracking-wider text-muted mb-2">
            Nearest Neighbors
          </h4>
          <div className="flex gap-1.5">
            {neighbors.map((neighborIdx, i) => (
              <NeighborThumbnail
                key={i}
                dataset={dataset}
                index={neighborIdx}
                onClick={() => {
                  setSelectedId(neighborIdx);
                  onSelectNeighbor?.(neighborIdx);
                }}
              />
            ))}
          </div>
        </div>

        <button
          onClick={() => setSelectedId(null)}
          className="w-full mt-2 px-3 py-1.5 text-sm text-muted hover:text-foreground
                     bg-surface border border-panel-border rounded-md transition-colors"
        >
          Close
        </button>
      </div>
    </Panel>
  );
}

function SpritePreview({
  atlas,
  index,
  gridSize,
}: {
  atlas: HTMLImageElement;
  index: number;
  gridSize: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tileSize = atlas.width / gridSize;
    const col = index % gridSize;
    const row = Math.floor(index / gridSize);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    ctx.drawImage(
      atlas,
      col * tileSize,
      row * tileSize,
      tileSize,
      tileSize,
      0,
      0,
      64,
      64
    );
  }, [atlas, index, gridSize]);

  return (
    <canvas
      ref={canvasRef}
      width={64}
      height={64}
      className="w-16 h-16 bg-surface rounded border border-panel-border mx-auto"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

function NeighborThumbnail({
  dataset,
  index,
  onClick,
}: {
  dataset: NonNullable<ReturnType<typeof useCurrentDataset>>;
  index: number;
  onClick: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const label = dataset.data.labels[index];
  const color = getClassColor(label);

  useEffect(() => {
    const canvas = canvasRef.current;
    const atlas = dataset.spriteAtlas;
    if (!canvas || !atlas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gridSize = dataset.spriteGridSize;
    const tileSize = atlas.width / gridSize;
    const col = index % gridSize;
    const row = Math.floor(index / gridSize);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 32, 32);
    ctx.drawImage(
      atlas,
      col * tileSize,
      row * tileSize,
      tileSize,
      tileSize,
      0,
      0,
      32,
      32
    );
  }, [dataset, index]);

  if (dataset.spriteAtlas) {
    return (
      <button
        onClick={onClick}
        className="relative group"
        title={`Point #${index}`}
      >
        <canvas
          ref={canvasRef}
          width={32}
          height={32}
          className="w-8 h-8 bg-surface rounded border border-panel-border
                     group-hover:border-accent transition-colors"
          style={{ imageRendering: "pixelated" }}
        />
        <span
          className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-background"
          style={{ backgroundColor: color }}
        />
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="w-8 h-8 rounded border border-panel-border bg-surface
                 hover:border-accent transition-colors flex items-center justify-center"
      style={{ borderLeftColor: color, borderLeftWidth: 3 }}
      title={`Point #${index}`}
    >
      <span className="text-[8px] font-mono text-muted">{index}</span>
    </button>
  );
}
