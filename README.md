# Neural Manifold Explorer

Interactive 3D visualization for exploring high-dimensional embeddings projected into 3D space using UMAP. Navigate through learned representations from neural networks and see how models cluster similar data.

## Design

Blueprint / technical-drawing aesthetic with a scientific-paper layout:
- Warm paper-white background with subtle cyan grid
- IBM Plex font family (Sans, Mono, Serif)
- Oxblood accent for selections and highlights
- Document-style vertical layout with sections: Abstract, Figure, Table, Methodology

## Features

- **3D Point Cloud**: 5,000 data points as instanced octahedrons with drafting-style dimension ticks
- **Three Datasets**: MNIST, CIFAR-10, 20-Newsgroups with class-balanced samples
- **Point Inspection**: Click to see specimen card with image/text, class info, and k-NN neighbors
- **Leader Lines**: Selected points get blueprint-style callout annotations
- **Physics Simulation**: Anchor/repel/attract forces to explore cluster dynamics
- **Class Filtering**: Table-based class isolation with click-to-filter

## Tech Stack

- Next.js 15 / React 19 / TypeScript
- Three.js / React Three Fiber / Drei
- Tailwind CSS v4
- Zustand

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Data Generation

Pre-computed embeddings and projections are included. To regenerate:

```bash
cd data_gen
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

python embed_mnist.py
python embed_cifar.py
python embed_text.py

python project.py --dataset all
python build_sprites.py --dataset all
```

## Controls

- **Orbit/Pan/Zoom**: Mouse drag / right-drag / scroll
- **Select Point**: Click on a point
- **Deselect**: Click empty space or press Escape
- **Filter Classes**: Click table rows

## Architecture

```
src/
  components/
    ManifoldExplorer.tsx     # Main document layout
    document/
      Header.tsx             # Title bar + revision stamp
      AbstractSection.tsx    # Paper abstract
      FigureSection.tsx      # 3D canvas + controls
      Footer.tsx             # Drawn by credit
    canvas/
      Scene.tsx              # R3F scene (light theme)
      PointCloud.tsx         # Instanced mesh rendering
      LeaderLine.tsx         # Selection callout overlay
    ui/
      InspectorCard.tsx      # Specimen card for selected point
      LoadingBar.tsx         # Progress indicator
      Panel.tsx              # Shared panel styling
  lib/
    physics/                 # Web Worker simulation
    data/                    # Dataset loading
    colors.ts                # Blueprint palette
    store.ts                 # Zustand state
```

## License

MIT
