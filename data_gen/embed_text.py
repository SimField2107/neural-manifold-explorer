#!/usr/bin/env python3
"""
Extract embeddings from 20 Newsgroups using sentence-transformers.
Outputs raw embeddings to be projected by project.py.
"""

import json
from pathlib import Path

import numpy as np
from sklearn.datasets import fetch_20newsgroups
from sentence_transformers import SentenceTransformer
from tqdm import tqdm

NUM_SAMPLES = 5000
SEED = 42

np.random.seed(SEED)

SELECTED_CATEGORIES = [
    "comp.graphics",
    "comp.sys.mac.hardware",
    "rec.autos",
    "rec.sport.baseball",
    "sci.med",
    "sci.space",
    "talk.politics.guns",
    "talk.politics.mideast",
    "talk.religion.misc",
    "misc.forsale",
]

DISPLAY_NAMES = [
    "Graphics",
    "Mac Hardware",
    "Autos",
    "Baseball",
    "Medicine",
    "Space",
    "Politics (Guns)",
    "Politics (Mideast)",
    "Religion",
    "For Sale",
]


def clean_text(text: str, max_chars: int = 300) -> str:
    lines = text.split("\n")
    content_lines = []
    in_header = True

    for line in lines:
        stripped = line.strip()
        if in_header and (
            not stripped
            or stripped.startswith("From:")
            or stripped.startswith("Subject:")
            or stripped.startswith("Organization:")
            or stripped.startswith("Lines:")
            or stripped.startswith("Nntp-Posting-Host:")
            or stripped.startswith("X-")
            or stripped.startswith("Reply-To:")
            or stripped.startswith("Distribution:")
            or stripped.startswith("Keywords:")
            or "writes:" in stripped
            or "@" in stripped[:50]
        ):
            continue
        else:
            in_header = False
            if stripped:
                content_lines.append(stripped)

    text = " ".join(content_lines)
    text = " ".join(text.split())
    return text[:max_chars]


def main():
    output_dir = Path(__file__).parent / "output"
    output_dir.mkdir(exist_ok=True)

    print("Loading 20 Newsgroups dataset...")
    newsgroups = fetch_20newsgroups(
        subset="train",
        categories=SELECTED_CATEGORIES,
        remove=("headers", "footers", "quotes"),
        random_state=SEED,
    )

    category_to_idx = {cat: i for i, cat in enumerate(SELECTED_CATEGORIES)}

    texts = newsgroups.data
    original_labels = newsgroups.target
    target_names = newsgroups.target_names

    labels = []
    for orig_label in original_labels:
        cat_name = target_names[orig_label]
        new_label = category_to_idx[cat_name]
        labels.append(new_label)
    labels = np.array(labels)

    samples_per_class = NUM_SAMPLES // 10
    class_indices: dict[int, list[int]] = {i: [] for i in range(10)}
    for idx, label in enumerate(labels):
        class_indices[label].append(idx)

    balanced_indices = []
    for class_idx in range(10):
        indices = class_indices[class_idx]
        np.random.shuffle(indices)
        available = min(len(indices), samples_per_class)
        balanced_indices.extend(indices[:available])

    np.random.shuffle(balanced_indices)
    print(f"Selected {len(balanced_indices)} balanced samples")

    selected_texts = [texts[i] for i in balanced_indices]
    selected_labels = labels[balanced_indices]
    cleaned_texts = [clean_text(t) for t in selected_texts]

    print("Loading sentence-transformers model...")
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

    print("Computing embeddings...")
    embeddings = model.encode(
        cleaned_texts,
        show_progress_bar=True,
        batch_size=64,
        convert_to_numpy=True,
    )

    print(f"Embeddings shape: {embeddings.shape}")
    print(f"Labels shape: {selected_labels.shape}")

    np.save(output_dir / "newsgroups_embeddings.npy", embeddings)
    np.save(output_dir / "newsgroups_labels.npy", selected_labels)

    with open(output_dir / "newsgroups_texts.json", "w") as f:
        json.dump(cleaned_texts, f)

    with open(output_dir / "newsgroups_class_names.json", "w") as f:
        json.dump(DISPLAY_NAMES, f)

    print("Done! Saved to output/newsgroups_*.npy")


if __name__ == "__main__":
    main()
