"use client";

import { useCallback, useState, useEffect } from "react";
import { Header } from "./document/Header";
import { AbstractSection } from "./document/AbstractSection";
import { FigureSection } from "./document/FigureSection";
import { Footer } from "./document/Footer";
import { LoadingBar } from "./ui/LoadingBar";
import { useDataset } from "@/hooks/useDataset";
import { useFps } from "@/hooks/useFps";
import { usePhysics } from "@/hooks/usePhysics";
import { useManifoldStore } from "@/lib/store";
import { getClassColor } from "@/lib/colors";

export function ManifoldExplorer() {
  useDataset();
  const { fps, tick } = useFps();
  const setSelectedId = useManifoldStore((s) => s.setSelectedId);
  const clearIsolatedClasses = useManifoldStore((s) => s.clearIsolatedClasses);
  const [physicsPositions, setPhysicsPositions] = useState<Float32Array | null>(
    null
  );

  const handlePositionsUpdate = useCallback((positions: Float32Array) => {
    setPhysicsPositions(new Float32Array(positions));
  }, []);

  const { reset: resetPhysics } = usePhysics(handlePositionsUpdate);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
        clearIsolatedClasses();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setSelectedId, clearIsolatedClasses]);

  return (
    <main className="min-h-screen">
      <LoadingBar />
      <Header />
      <DatasetTabs />
      <AbstractSection />
      <FigureSection
        physicsPositions={physicsPositions}
        onFrame={tick}
        onReset={resetPhysics}
      />
      <ClassTableSection />
      <MethodologySection />
      <Footer />
      <FpsIndicator fps={fps} />
    </main>
  );
}

function DatasetTabs() {
  const activeDataset = useManifoldStore((s) => s.activeDataset);
  const setActiveDataset = useManifoldStore((s) => s.setActiveDataset);

  const datasets = [
    { id: "mnist" as const, label: "MNIST" },
    { id: "cifar10" as const, label: "CIFAR-10" },
    { id: "newsgroups" as const, label: "20-NEWSGROUPS" },
  ];

  return (
    <div className="px-8 py-3 max-w-6xl mx-auto">
      <div className="flex gap-6 border-b border-rule-faded">
        {datasets.map((d) => (
          <button
            key={d.id}
            onClick={() => setActiveDataset(d.id)}
            className={`
              pb-2 text-sm font-medium transition-colors relative
              ${activeDataset === d.id ? "text-ink" : "text-ink-soft hover:text-ink"}
            `}
          >
            {d.label}
            {activeDataset === d.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-oxblood" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function ClassTableSection() {
  const dataset = useManifoldStore((s) => s.loadedDatasets[s.activeDataset]);
  const isolatedClasses = useManifoldStore((s) => s.isolatedClasses);
  const toggleIsolatedClass = useManifoldStore((s) => s.toggleIsolatedClass);
  const clearIsolatedClasses = useManifoldStore((s) => s.clearIsolatedClasses);

  if (!dataset) return null;

  const classNames = dataset.data.classNames;
  const labels = dataset.data.labels;

  const counts: Record<number, number> = {};
  for (let i = 0; i < labels.length; i++) {
    counts[labels[i]] = (counts[labels[i]] || 0) + 1;
  }

  const hasIsolation = isolatedClasses.size > 0;

  return (
    <section className="px-8 py-6 max-w-6xl mx-auto">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-xs font-semibold tracking-widest text-ink-soft uppercase">
          § 3 · Table 1 · Class Composition
        </h2>
        {hasIsolation && (
          <button
            onClick={clearIsolatedClasses}
            className="text-xs text-oxblood hover:underline"
          >
            Clear filter
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-cyan text-left">
              <th className="py-2 pr-4 font-mono text-xs text-ink-soft w-16">ID</th>
              <th className="py-2 pr-4 font-mono text-xs text-ink-soft">Class</th>
              <th className="py-2 pr-4 font-mono text-xs text-ink-soft text-right w-20">
                Count
              </th>
              <th className="py-2 w-8" />
            </tr>
          </thead>
          <tbody>
            {classNames.map((name, idx) => {
              const isIsolated = isolatedClasses.has(idx);
              const isDimmed = hasIsolation && !isIsolated;
              const color = getClassColor(idx);

              return (
                <tr
                  key={idx}
                  onClick={() => toggleIsolatedClass(idx)}
                  className={`
                    border-b border-rule-faded cursor-pointer transition-opacity
                    hover:bg-cyan-soft/20
                    ${isDimmed ? "opacity-40" : ""}
                    ${isIsolated ? "bg-cyan-soft/30" : ""}
                  `}
                >
                  <td className="py-2 pr-4 font-mono text-ink-soft">{idx}</td>
                  <td className="py-2 pr-4">{name}</td>
                  <td className="py-2 pr-4 font-mono text-right">{counts[idx] || 0}</td>
                  <td className="py-2">
                    <span
                      className="inline-block w-3 h-3 rounded-sm"
                      style={{ backgroundColor: color }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MethodologySection() {
  return (
    <section className="px-8 py-6 max-w-6xl mx-auto">
      <h2 className="text-xs font-semibold tracking-widest text-ink-soft uppercase mb-4">
        § 4 · Methodology
      </h2>

      <div className="font-serif text-sm leading-relaxed text-ink max-w-3xl space-y-4">
        <div>
          <h3 className="font-sans font-semibold text-ink mb-1">4.1 Embeddings</h3>
          <p className="text-justify">
            Feature vectors were extracted from trained neural networks: a small CNN
            for MNIST (<span className="font-mono text-xs">d=64</span>), ResNet-18 for
            CIFAR-10 (<span className="font-mono text-xs">d=512</span>), and
            sentence-transformers MiniLM for text (
            <span className="font-mono text-xs">d=384</span>).
          </p>
        </div>

        <div>
          <h3 className="font-sans font-semibold text-ink mb-1">4.2 Projection</h3>
          <p className="text-justify">
            Dimensionality reduction via UMAP with parameters{" "}
            <span className="font-mono text-xs">
              n_components=3, n_neighbors=15, min_dist=0.1, metric=cosine
            </span>
            . Positions normalized to the unit cube.
          </p>
        </div>

        <div>
          <h3 className="font-sans font-semibold text-ink mb-1">4.3 Neighbors</h3>
          <p className="text-justify">
            k-nearest neighbors (<span className="font-mono text-xs">k=10</span>)
            computed in the original embedding space using cosine similarity.
          </p>
        </div>

        <div className="pt-4 border-t border-rule-faded">
          <h3 className="font-sans font-semibold text-ink mb-2">References</h3>
          <ol className="list-decimal list-inside text-xs text-ink-soft space-y-1">
            <li>
              McInnes, L., Healy, J., & Melville, J. (2018). UMAP: Uniform Manifold
              Approximation and Projection for Dimension Reduction.{" "}
              <span className="font-mono">arXiv:1802.03426</span>
            </li>
            <li>
              LeCun, Y., et al. (1998). Gradient-based learning applied to document
              recognition. <span className="italic">Proceedings of the IEEE</span>.
            </li>
            <li>
              Krizhevsky, A. (2009). Learning Multiple Layers of Features from Tiny
              Images. Technical Report.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

function FpsIndicator({ fps }: { fps: number }) {
  return (
    <div className="fixed bottom-4 right-4 text-[10px] font-mono text-ink-soft/50">
      {fps.toFixed(0)} FPS
    </div>
  );
}
