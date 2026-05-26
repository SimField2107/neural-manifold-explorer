# Data Generation Pipeline

This directory contains scripts to generate embeddings, UMAP projections, and sprite atlases for the Neural Manifold Explorer.

## Prerequisites

```bash
cd data_gen
pip install -r requirements.txt
```

## Usage

### Generate all datasets

```bash
# Step 1: Extract embeddings
python embed_mnist.py
python embed_cifar.py
python embed_text.py

# Step 2: Project to 3D with UMAP and compute k-NN
python project.py --dataset all

# Step 3: Build sprite atlases
python build_sprites.py --dataset all
```

### Generate a single dataset

```bash
# MNIST only
python embed_mnist.py
python project.py --dataset mnist
python build_sprites.py --dataset mnist
```

## Output

Intermediate files are saved to `output/`:
- `*_embeddings.npy` - Raw high-dimensional embeddings
- `*_labels.npy` - Class labels
- `*_images.npy` - Original images (MNIST/CIFAR only)
- `*_class_names.json` - Human-readable class names

Final web assets are saved to `../public/data/`:
- `{dataset}.json` - Positions, labels, k-NN indices, class names
- `{dataset}.png` - Sprite atlas (image datasets only)
- `newsgroups_texts.json` - Original text snippets

## Dataset Details

### MNIST
- 5,000 samples (500 per digit)
- 64-dimensional embeddings from a small CNN
- Sprite tiles: 32x32 grayscale

### CIFAR-10
- 5,000 samples (500 per class)
- 512-dimensional embeddings from ResNet-18 (pretrained)
- Sprite tiles: 32x32 RGB

### 20-Newsgroups
- ~5,000 samples across 10 categories
- 384-dimensional embeddings from all-MiniLM-L6-v2
- No sprite atlas; text snippets stored separately
