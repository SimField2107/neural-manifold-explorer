#!/usr/bin/env python3
"""
Project embeddings to 3D using UMAP and compute k-NN indices.
Outputs JSON files ready for the web app.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from sklearn.neighbors import NearestNeighbors
import umap

K_NEIGHBORS = 10
UMAP_N_NEIGHBORS = 15
UMAP_MIN_DIST = 0.1
SEED = 42


def normalize_positions(positions: np.ndarray) -> np.ndarray:
    center = positions.mean(axis=0)
    positions = positions - center

    max_abs = np.abs(positions).max()
    if max_abs > 0:
        positions = positions / max_abs

    return positions


def compute_knn(embeddings: np.ndarray, k: int) -> np.ndarray:
    nn = NearestNeighbors(n_neighbors=k + 1, metric="cosine")
    nn.fit(embeddings)
    _, indices = nn.kneighbors(embeddings)
    return indices[:, 1:].astype(np.uint16)


def project_dataset(
    name: str,
    embeddings_path: Path,
    labels_path: Path,
    class_names_path: Path,
    output_dir: Path,
):
    print(f"\nProjecting {name}...")

    embeddings = np.load(embeddings_path)
    labels = np.load(labels_path)

    with open(class_names_path) as f:
        class_names = json.load(f)

    print(f"  Embeddings: {embeddings.shape}")
    print(f"  Labels: {labels.shape}")

    print("  Running UMAP...")
    reducer = umap.UMAP(
        n_components=3,
        n_neighbors=UMAP_N_NEIGHBORS,
        min_dist=UMAP_MIN_DIST,
        metric="cosine",
        random_state=SEED,
        verbose=True,
    )
    positions_3d = reducer.fit_transform(embeddings)
    positions_3d = normalize_positions(positions_3d)

    print("  Computing k-NN...")
    neighbors = compute_knn(embeddings, K_NEIGHBORS)

    output = {
        "positions": positions_3d.flatten().tolist(),
        "labels": labels.tolist(),
        "neighbors": neighbors.flatten().tolist(),
        "classNames": class_names,
    }

    output_path = output_dir / f"{name}.json"
    with open(output_path, "w") as f:
        json.dump(output, f)

    print(f"  Saved to {output_path}")
    print(f"  File size: {output_path.stat().st_size / 1024:.1f} KB")

    return positions_3d.shape[0]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--dataset",
        choices=["mnist", "cifar10", "newsgroups", "all"],
        default="all",
        help="Which dataset to project",
    )
    args = parser.parse_args()

    data_dir = Path(__file__).parent / "output"
    output_dir = Path(__file__).parent.parent / "public" / "data"
    output_dir.mkdir(parents=True, exist_ok=True)

    datasets = {
        "mnist": {
            "embeddings": data_dir / "mnist_embeddings.npy",
            "labels": data_dir / "mnist_labels.npy",
            "class_names": data_dir / "mnist_class_names.json",
        },
        "cifar10": {
            "embeddings": data_dir / "cifar10_embeddings.npy",
            "labels": data_dir / "cifar10_labels.npy",
            "class_names": data_dir / "cifar10_class_names.json",
        },
        "newsgroups": {
            "embeddings": data_dir / "newsgroups_embeddings.npy",
            "labels": data_dir / "newsgroups_labels.npy",
            "class_names": data_dir / "newsgroups_class_names.json",
        },
    }

    to_process = [args.dataset] if args.dataset != "all" else list(datasets.keys())

    for name in to_process:
        paths = datasets[name]
        if not paths["embeddings"].exists():
            print(f"Skipping {name}: embeddings not found at {paths['embeddings']}")
            continue

        project_dataset(
            name,
            paths["embeddings"],
            paths["labels"],
            paths["class_names"],
            output_dir,
        )

    if args.dataset in ["newsgroups", "all"]:
        texts_src = data_dir / "newsgroups_texts.json"
        if texts_src.exists():
            texts_dst = output_dir / "newsgroups_texts.json"
            import shutil
            shutil.copy(texts_src, texts_dst)
            print(f"\nCopied texts to {texts_dst}")

    print("\nProjection complete!")


if __name__ == "__main__":
    main()
