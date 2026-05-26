# Neural Manifold Explorer

Interactive 3D visualization for exploring high-dimensional embeddings projected into 3D space using UMAP. Navigate through learned representations from neural networks and see how models cluster similar data.

## Features

- **3D Point Cloud Visualization**: Explore 5,000 data points rendered as instanced octahedrons using Three.js and React Three Fiber
- **Three Datasets**: 
  - MNIST (handwritten digits) - clean, well-separated clusters
  - CIFAR-10 (natural images) - messier clusters showing model confusion
  - 20-Newsgroups (text posts) - semantic clustering across topics
- **Interactive Inspection**: Click any point to see the original image/text, class label, and nearest neighbors
- **Physics Simulation**: Toggle a physics engine where similar points attract and dissimilar points repel
- **Class Filtering**: Click legend items to isolate specific classes

## Tech Stack

- Next.js 15 / React 19 / TypeScript
- Three.js / React Three Fiber / Drei / Postprocessing
- Tailwind CSS v4
- Zustand (state management)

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

- **Orbit/Pan/Zoom**: Mouse drag / right-click / scroll
- **Select Point**: Click on a point
- **Deselect**: Click empty space or press Escape
- **Filter Classes**: Click legend items
- **Physics**: Toggle in left panel, adjust sliders

## Architecture

```
src/
  components/
    ManifoldExplorer.tsx   # Main layout
    canvas/
      Scene.tsx            # R3F scene setup
      PointCloud.tsx       # Instanced mesh rendering
    ui/
      HUD.tsx             # Title, FPS counter
      DatasetSwitcher.tsx # Dataset tabs
      PhysicsPanel.tsx    # Physics controls
      InspectorPanel.tsx  # Point details + neighbors
      Legend.tsx          # Class legend with filtering
  lib/
    physics/
      worker.ts           # Web Worker for physics simulation
      simulation.ts       # Force calculations
      spatialHash.ts      # Spatial partitioning for performance
    data/
      loader.ts           # Dataset fetching and parsing
      types.ts            # TypeScript interfaces
    colors.ts             # Class color palette
    store.ts              # Zustand state management
  hooks/
    useDataset.ts         # Dataset loading hook
    usePhysics.ts         # Physics worker integration
    useFps.ts             # FPS measurement
```

## Performance

- Uses `InstancedMesh` for single draw call rendering of 5,000 points
- Physics runs in a Web Worker to avoid blocking the main thread
- Spatial hash grid for O(N) neighbor lookups instead of O(N²)
- Throttled pointer events for responsive hovering
- Lazy dataset loading (only active dataset is in memory)

## License

MIT
