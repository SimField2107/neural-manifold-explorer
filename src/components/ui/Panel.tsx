"use client";

import { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
  title?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

export function Panel({
  children,
  className = "",
  title,
}: PanelProps) {
  return (
    <div
      className={`
        bg-panel backdrop-blur-sm border border-panel-border rounded-lg
        ${className}
      `}
    >
      {title && (
        <div className="px-3 py-2 border-b border-panel-border">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted">
            {title}
          </h3>
        </div>
      )}
      <div className="p-3">{children}</div>
    </div>
  );
}

export function PanelRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string | number;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <span className="text-sm text-muted">{label}</span>
      {value !== undefined && (
        <span className="font-mono text-sm tabular-nums">{value}</span>
      )}
      {children}
    </div>
  );
}

export function SliderRow({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="py-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-muted">{label}</span>
        <span className="font-mono text-xs tabular-nums text-accent">
          {value.toFixed(2)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );
}
