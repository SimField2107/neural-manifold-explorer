#!/usr/bin/env python3
"""
Build sprite atlases from image arrays for MNIST and CIFAR-10.
Tiles 32x32 images into a single PNG atlas.
"""

import argparse
import math
from pathlib import Path

import numpy as np
from PIL import Image
from tqdm import tqdm

TILE_SIZE = 32


def build_atlas(images: np.ndarray, output_path: Path, name: str):
    n_images = images.shape[0]
    grid_size = math.ceil(math.sqrt(n_images))
    atlas_size = grid_size * TILE_SIZE

    print(f"  Building {grid_size}x{grid_size} atlas ({atlas_size}x{atlas_size} px)")

    atlas = Image.new("RGB", (atlas_size, atlas_size), (11, 12, 14))

    for idx in tqdm(range(n_images), desc=f"  Tiling {name}"):
        img = images[idx]

        if img.ndim == 2:
            img = np.stack([img, img, img], axis=-1)
        elif img.shape[0] == 1:
            img = np.repeat(img, 3, axis=0)
            img = img.transpose(1, 2, 0)
        elif img.shape[0] == 3:
            img = img.transpose(1, 2, 0)

        img = (img * 255).clip(0, 255).astype(np.uint8)
        pil_img = Image.fromarray(img)
        pil_img = pil_img.resize((TILE_SIZE, TILE_SIZE), Image.Resampling.NEAREST)

        col = idx % grid_size
        row = idx // grid_size
        x = col * TILE_SIZE
        y = row * TILE_SIZE

        atlas.paste(pil_img, (x, y))

    atlas.save(output_path, optimize=True)
    print(f"  Saved to {output_path}")
    print(f"  File size: {output_path.stat().st_size / 1024 / 1024:.2f} MB")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--dataset",
        choices=["mnist", "cifar10", "all"],
        default="all",
        help="Which dataset to build sprites for",
    )
    args = parser.parse_args()

    data_dir = Path(__file__).parent / "output"
    output_dir = Path(__file__).parent.parent / "public" / "data"
    output_dir.mkdir(parents=True, exist_ok=True)

    datasets = {
        "mnist": data_dir / "mnist_images.npy",
        "cifar10": data_dir / "cifar10_images.npy",
    }

    to_process = [args.dataset] if args.dataset != "all" else list(datasets.keys())

    for name in to_process:
        images_path = datasets[name]
        if not images_path.exists():
            print(f"Skipping {name}: images not found at {images_path}")
            continue

        print(f"\nBuilding sprite atlas for {name}...")
        images = np.load(images_path)
        print(f"  Loaded {images.shape[0]} images, shape: {images.shape}")

        output_path = output_dir / f"{name}.png"
        build_atlas(images, output_path, name)

    print("\nSprite atlas generation complete!")


if __name__ == "__main__":
    main()
