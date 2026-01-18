import type { Layer } from '@/store';

/**
 * Snapshot of layer state before an interaction begins.
 * Used to calculate deltas during manipulation and for history (Stage 5).
 */
export interface LayerSnapshot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

/**
 * Creates a snapshot from a layer for interaction tracking.
 */
export function createSnapshot(layer: Layer): LayerSnapshot {
  return {
    id: layer.id,
    x: layer.x,
    y: layer.y,
    width: layer.width,
    height: layer.height,
    rotation: layer.rotation,
  };
}