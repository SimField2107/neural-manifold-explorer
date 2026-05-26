export class SpatialHash {
  private cellSize: number;
  private cells: Map<string, number[]>;
  private positions: Float32Array;

  constructor(cellSize: number) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this.positions = new Float32Array(0);
  }

  private hash(x: number, y: number, z: number): string {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    const cz = Math.floor(z / this.cellSize);
    return `${cx},${cy},${cz}`;
  }

  build(positions: Float32Array): void {
    this.positions = positions;
    this.cells.clear();

    const n = positions.length / 3;
    for (let i = 0; i < n; i++) {
      const idx = i * 3;
      const key = this.hash(positions[idx], positions[idx + 1], positions[idx + 2]);

      let cell = this.cells.get(key);
      if (!cell) {
        cell = [];
        this.cells.set(key, cell);
      }
      cell.push(i);
    }
  }

  getNeighbors(index: number, radius: number): number[] {
    const idx = index * 3;
    const x = this.positions[idx];
    const y = this.positions[idx + 1];
    const z = this.positions[idx + 2];

    const neighbors: number[] = [];
    const cellRadius = Math.ceil(radius / this.cellSize);
    const radiusSq = radius * radius;

    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    const cz = Math.floor(z / this.cellSize);

    for (let dx = -cellRadius; dx <= cellRadius; dx++) {
      for (let dy = -cellRadius; dy <= cellRadius; dy++) {
        for (let dz = -cellRadius; dz <= cellRadius; dz++) {
          const key = `${cx + dx},${cy + dy},${cz + dz}`;
          const cell = this.cells.get(key);
          if (!cell) continue;

          for (const j of cell) {
            if (j === index) continue;

            const jIdx = j * 3;
            const dx2 = this.positions[jIdx] - x;
            const dy2 = this.positions[jIdx + 1] - y;
            const dz2 = this.positions[jIdx + 2] - z;
            const distSq = dx2 * dx2 + dy2 * dy2 + dz2 * dz2;

            if (distSq < radiusSq) {
              neighbors.push(j);
            }
          }
        }
      }
    }

    return neighbors;
  }
}
