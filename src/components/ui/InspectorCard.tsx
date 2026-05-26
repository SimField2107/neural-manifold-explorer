"use client";

import { useRef, useEffect } from "react";
import { useManifoldStore, useCurrentDataset } from "@/lib/store";
import { getClassColor } from "@/lib/colors";
import { getNeighbors, getPosition } from "@/lib/data/loader";

interface InspectorCardProps {
  onSelectNeighbor?: (index: number) => void;
}

export function InspectorCard({ onSelectNeighbor }: InspectorCardProps) {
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
    <div className="p-4 hairline bg-paper">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xs font-semibold tracking-widest text-ink-soft uppercase">
          Specimen #{selectedId}
        </h3>
        <button
          onClick={() => setSelectedId(null)}
          className="text-xs text-ink-soft hover:text-oxblood"
        >
          ×
        </button>
      </div>

      {hasImages && dataset.spriteAtlas && (
        <div className="mb-3 flex justify-center">
          <SpritePreview
            atlas={dataset.spriteAtlas}
            index={selectedId}
            gridSize={dataset.spriteGridSize}
          />
        </div>
      )}

      {text && (
        <div className="mb-3 p-2 bg-paper-light hairline-faded text-xs leading-relaxed max-h-20 overflow-y-auto font-serif">
          {text.slice(0, 150)}
          {text.length > 150 && "..."}
        </div>
      )}

      <div className="flex items-center gap-2 mb-3">
        <span
          className="w-3 h-3 rounded-sm"
          style={{ backgroundColor: classColor }}
        />
        <span className="text-sm font-medium">{className}</span>
        <span className="text-xs text-ink-soft font-mono">(class {label})</span>
      </div>

      <div className="text-[10px] font-mono text-ink-soft mb-4">
        pos: [{position.map((p) => (p >= 0 ? "+" : "") + p.toFixed(2)).join(", ")}]
      </div>

      <div className="border-t border-rule-faded pt-3">
        <h4 className="text-[10px] font-semibold tracking-widest text-ink-soft uppercase mb-2">
          k-NN (embedding space)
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
    </div>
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
    ctx.fillStyle = "#f4f1e8";
    ctx.fillRect(0, 0, 64, 64);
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
      className="w-16 h-16 hairline"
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
    ctx.fillStyle = "#f4f1e8";
    ctx.fillRect(0, 0, 28, 28);
    ctx.drawImage(
      atlas,
      col * tileSize,
      row * tileSize,
      tileSize,
      tileSize,
      0,
      0,
      28,
      28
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
          width={28}
          height={28}
          className="w-7 h-7 hairline group-hover:border-oxblood transition-colors"
          style={{ imageRendering: "pixelated" }}
        />
        <span
          className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-sm border border-paper"
          style={{ backgroundColor: color }}
        />
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="w-7 h-7 hairline hover:border-oxblood transition-colors flex items-center justify-center"
      style={{ borderLeftColor: color, borderLeftWidth: 3 }}
      title={`Point #${index}`}
    >
      <span className="text-[8px] font-mono text-ink-soft">{index}</span>
    </button>
  );
}
