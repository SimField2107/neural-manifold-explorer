#!/usr/bin/env python3
"""
Extract embeddings from MNIST using a small CNN trained for a few epochs.
Outputs raw embeddings to be projected by project.py.
"""

import json
import os
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader, Subset
from torchvision import datasets, transforms
from tqdm import tqdm

EMBED_DIM = 64
NUM_SAMPLES = 5000
BATCH_SIZE = 128
EPOCHS = 3
SEED = 42

torch.manual_seed(SEED)
np.random.seed(SEED)


class SmallCNN(nn.Module):
    def __init__(self, embed_dim: int = 64):
        super().__init__()
        self.conv1 = nn.Conv2d(1, 32, 3, padding=1)
        self.conv2 = nn.Conv2d(32, 64, 3, padding=1)
        self.conv3 = nn.Conv2d(64, 128, 3, padding=1)
        self.pool = nn.MaxPool2d(2, 2)
        self.fc1 = nn.Linear(128 * 3 * 3, embed_dim)
        self.fc2 = nn.Linear(embed_dim, 10)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = self.pool(F.relu(self.conv3(x)))
        x = x.view(x.size(0), -1)
        x = F.relu(self.fc1(x))
        x = self.fc2(x)
        return x

    def embed(self, x: torch.Tensor) -> torch.Tensor:
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = self.pool(F.relu(self.conv3(x)))
        x = x.view(x.size(0), -1)
        x = F.relu(self.fc1(x))
        return x


def get_balanced_indices(dataset: datasets.MNIST, samples_per_class: int) -> list[int]:
    class_indices: dict[int, list[int]] = {i: [] for i in range(10)}

    for idx, (_, label) in enumerate(dataset):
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
        transforms.ToTensor(),
        transforms.Normalize((0.1307,), (0.3081,)),
    ])

    train_dataset = datasets.MNIST(
        root=str(output_dir / "raw"),
        train=True,
        download=True,
        transform=transform,
    )

    print("Training CNN for embedding extraction...")
    model = SmallCNN(embed_dim=EMBED_DIM).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
    criterion = nn.CrossEntropyLoss()

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)

    model.train()
    for epoch in range(EPOCHS):
        total_loss = 0
        correct = 0
        total = 0

        for images, labels in tqdm(train_loader, desc=f"Epoch {epoch + 1}/{EPOCHS}"):
            images, labels = images.to(device), labels.to(device)

            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            total_loss += loss.item()
            _, predicted = outputs.max(1)
            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()

        acc = 100.0 * correct / total
        print(f"  Loss: {total_loss / len(train_loader):.4f}, Accuracy: {acc:.2f}%")

    print(f"\nExtracting embeddings for {NUM_SAMPLES} balanced samples...")
    samples_per_class = NUM_SAMPLES // 10
    balanced_indices = get_balanced_indices(train_dataset, samples_per_class)
    subset = Subset(train_dataset, balanced_indices)
    subset_loader = DataLoader(subset, batch_size=BATCH_SIZE, shuffle=False)

    model.eval()
    embeddings = []
    labels_list = []
    images_list = []

    with torch.no_grad():
        for images, labels in tqdm(subset_loader, desc="Extracting"):
            images = images.to(device)
            emb = model.embed(images)
            embeddings.append(emb.cpu().numpy())
            labels_list.append(labels.numpy())
            images_list.append((images.cpu().numpy() * 0.3081 + 0.1307).clip(0, 1))

    embeddings = np.vstack(embeddings)
    labels_arr = np.concatenate(labels_list)
    images_arr = np.vstack(images_list)

    print(f"Embeddings shape: {embeddings.shape}")
    print(f"Labels shape: {labels_arr.shape}")
    print(f"Images shape: {images_arr.shape}")

    np.save(output_dir / "mnist_embeddings.npy", embeddings)
    np.save(output_dir / "mnist_labels.npy", labels_arr)
    np.save(output_dir / "mnist_images.npy", images_arr)

    class_names = [str(i) for i in range(10)]
    with open(output_dir / "mnist_class_names.json", "w") as f:
        json.dump(class_names, f)

    print("Done! Saved to output/mnist_*.npy")


if __name__ == "__main__":
    main()
