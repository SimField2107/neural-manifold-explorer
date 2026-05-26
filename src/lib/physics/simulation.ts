import { SpatialHash } from "./spatialHash";

export interface SimulationParams {
  kAnchor: number;
  kRepel: number;
  kAttract: number;
}

export class PhysicsSimulation {
  private positions: Float32Array;
  private velocities: Float32Array;
  private anchorPositions: Float32Array;
  private labels: Uint8Array;
  private spatialHash: SpatialHash;

  private readonly damping = 0.85;
  private readonly maxForce = 0.1;
  private readonly interactionRadius = 0.15;
  private readonly repelEps = 0.0001;

  constructor(
    positions: Float32Array,
    anchorPositions: Float32Array,
    labels: Uint8Array
  ) {
    this.positions = new Float32Array(positions);
    this.anchorPositions = anchorPositions;
    this.labels = labels;
    this.velocities = new Float32Array(positions.length);
    this.spatialHash = new SpatialHash(this.interactionRadius);
  }

  reset(): void {
    this.positions.set(this.anchorPositions);
    this.velocities.fill(0);
  }

  step(params: SimulationParams): void {
    const n = this.positions.length / 3;
    const forces = new Float32Array(this.positions.length);

    this.spatialHash.build(this.positions);

    const classCentroids = this.computeClassCentroids();

    for (let i = 0; i < n; i++) {
      const idx = i * 3;
      let fx = 0,
        fy = 0,
        fz = 0;

      const px = this.positions[idx];
      const py = this.positions[idx + 1];
      const pz = this.positions[idx + 2];
      const label = this.labels[i];

      if (params.kAnchor > 0) {
        const ax = this.anchorPositions[idx] - px;
        const ay = this.anchorPositions[idx + 1] - py;
        const az = this.anchorPositions[idx + 2] - pz;
        fx += params.kAnchor * ax * 0.5;
        fy += params.kAnchor * ay * 0.5;
        fz += params.kAnchor * az * 0.5;
      }

      if (params.kRepel > 0 || params.kAttract > 0) {
        const neighbors = this.spatialHash.getNeighbors(i, this.interactionRadius);

        for (const j of neighbors) {
          const jIdx = j * 3;
          const dx = px - this.positions[jIdx];
          const dy = py - this.positions[jIdx + 1];
          const dz = pz - this.positions[jIdx + 2];
          const distSq = dx * dx + dy * dy + dz * dz;
          const dist = Math.sqrt(distSq);

          if (params.kRepel > 0 && distSq > this.repelEps) {
            const repelStrength = params.kRepel * 0.001 / Math.max(distSq, this.repelEps);
            fx += repelStrength * dx;
            fy += repelStrength * dy;
            fz += repelStrength * dz;
          }
        }
      }

      if (params.kAttract > 0 && classCentroids[label]) {
        const centroid = classCentroids[label];
        const cx = centroid.x - px;
        const cy = centroid.y - py;
        const cz = centroid.z - pz;
        fx += params.kAttract * cx * 0.02;
        fy += params.kAttract * cy * 0.02;
        fz += params.kAttract * cz * 0.02;
      }

      const forceMag = Math.sqrt(fx * fx + fy * fy + fz * fz);
      if (forceMag > this.maxForce) {
        const scale = this.maxForce / forceMag;
        fx *= scale;
        fy *= scale;
        fz *= scale;
      }

      forces[idx] = fx;
      forces[idx + 1] = fy;
      forces[idx + 2] = fz;
    }

    for (let i = 0; i < n; i++) {
      const idx = i * 3;

      this.velocities[idx] = (this.velocities[idx] + forces[idx]) * this.damping;
      this.velocities[idx + 1] = (this.velocities[idx + 1] + forces[idx + 1]) * this.damping;
      this.velocities[idx + 2] = (this.velocities[idx + 2] + forces[idx + 2]) * this.damping;

      this.positions[idx] += this.velocities[idx];
      this.positions[idx + 1] += this.velocities[idx + 1];
      this.positions[idx + 2] += this.velocities[idx + 2];
    }
  }

  private computeClassCentroids(): Record<number, { x: number; y: number; z: number }> {
    const n = this.positions.length / 3;
    const sums: Record<number, { x: number; y: number; z: number; count: number }> = {};

    for (let i = 0; i < n; i++) {
      const idx = i * 3;
      const label = this.labels[i];

      if (!sums[label]) {
        sums[label] = { x: 0, y: 0, z: 0, count: 0 };
      }

      sums[label].x += this.positions[idx];
      sums[label].y += this.positions[idx + 1];
      sums[label].z += this.positions[idx + 2];
      sums[label].count++;
    }

    const centroids: Record<number, { x: number; y: number; z: number }> = {};
    for (const label in sums) {
      const s = sums[label];
      centroids[label] = {
        x: s.x / s.count,
        y: s.y / s.count,
        z: s.z / s.count,
      };
    }

    return centroids;
  }

  getPositions(): Float32Array {
    return this.positions;
  }
}
