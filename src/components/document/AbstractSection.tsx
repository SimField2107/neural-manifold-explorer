"use client";

import { useCurrentDataset } from "@/lib/store";
import { DATASET_METAS } from "@/lib/data/types";

export function AbstractSection() {
  const dataset = useCurrentDataset();
  const meta = dataset?.meta ?? DATASET_METAS.mnist;

  return (
    <section className="px-8 py-6 max-w-6xl mx-auto">
      <h2 className="text-xs font-semibold tracking-widest text-ink-soft uppercase mb-3">
        § 1 · Abstract
      </h2>
      <p className="font-serif text-base leading-relaxed text-ink max-w-3xl text-justify">
        This interactive figure presents a three-dimensional projection of{" "}
        <span className="font-mono text-sm">{meta.pointCount.toLocaleString()}</span>{" "}
        high-dimensional embeddings from the {meta.name} dataset, reduced via Uniform
        Manifold Approximation and Projection (UMAP). Points are colored by ground-truth
        class label, enabling visual inspection of how the embedding space organizes
        semantically similar items into distinct clusters. The viewer may orbit, zoom,
        and select individual specimens for detailed inspection.
      </p>
    </section>
  );
}
