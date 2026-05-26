#!/usr/bin/env python3
"""
Extract embeddings from CIFAR-10 using a pretrained ResNet-18.
Outputs raw embeddings to be projected by project.py.
"""

import json
import os
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Subset
from torchvision import datasets, transforms, models
from tqdm import tqdm

NUM_SAMPLES = 5000
BATCH_SIZE = 128
SEED = 42

torch.manual_seed(SEED)
np.random.seed(SEED)

CIFAR_CLASSES = [
    "airplane",
    "automobile",
    "bird",
    "cat",
    "deer",
    "dog",
    "frog",
    "horse",
    "ship",
    "truck",
]


def get_balanced_indices(dataset: datasets.CIFAR10, samples_per_class: int) -> list[int]:
    class_indices: dict[int, list[int]] = {i: [] for i in range(10)}

    for idx in range(len(dataset)):
        _, label = dataset[idx]
        class_indices[label].append(idx)

    balanced = []
    for class_idx in range(10):
        indices = class_indices[class_idx]
        np.random.shuffle(indices)
        balanced.extend(indices[:samples_per_class])

    np.random.shuffle(balanced)
    return balanced


def main():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    output_dir = Path(__file__).parent / "output"
    output_dir.mkdir(exist_ok=True)

    transform = transforms.Compose([
        transforms.Resize(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    raw_transform = transforms.ToTensor()

    train_dataset = datasets.CIFAR10(
        root=str(output_dir / "raw"),
        train=True,
        download=True,
        transform=transform,
    )

    raw_dataset = datasets.CIFAR10(
        root=str(output_dir / "raw"),
        train=True,
        download=False,
        transform=raw_transform,
    )

    print("Loading pretrained ResNet-18...")
    model = models.resnet18(weights=models.ResNet18_Weights.IMAGENET1K_V1)
    model.fc = nn.Identity()
    model = model.to(device)
    model.eval()

    print(f"\nExtracting embeddings for {NUM_SAMPLES} balanced samples...")
    samples_per_class = NUM_SAMPLES // 10
    balanced_indices = get_balanced_indices(train_dataset, samples_per_class)

    subset = Subset(train_dataset, balanced_indices)
    raw_subset = Subset(raw_dataset, balanced_indices)

    subset_loader = DataLoader(subset, batch_size=BATCH_SIZE, shuffle=False)

    embeddings = []
    labels_list = []

    with torch.no_grad():
        for images, labels in tqdm(subset_loader, desc="Extracting embeddings"):
            images = images.to(device)
            emb = model(images)
            embeddings.append(emb.cpu().numpy())
            labels_list.append(labels.numpy())

    embeddings = np.vstack(embeddings)
    labels_arr = np.concatenate(labels_list)

    images_list = []
    for idx in tqdm(range(len(raw_subset)), desc="Collecting images"):
        img, _ = raw_subset[idx]
        images_list.append(img.numpy())
    images_arr = np.stack(images_list)

    print(f"Embeddings shape: {embeddings.shape}")
    print(f"Labels shape: {labels_arr.shape}")
    print(f"Images shape: {images_arr.shape}")

    np.save(output_dir / "cifar10_embeddings.npy", embeddings)
    np.save(output_dir / "cifar10_labels.npy", labels_arr)
    np.save(output_dir / "cifar10_images.npy", images_arr)

    with open(output_dir / "cifar10_class_names.json", "w") as f:
        json.dump(CIFAR_CLASSES, f)

    print("Done! Saved to output/cifar10_*.npy")


if __name__ == "__main__":
    main()
