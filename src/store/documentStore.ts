import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { getDefaultDevice, type Device } from '@/config/devices';

// Layer z-index starts from this value
const LAYER_BASE_Z_INDEX = 0;

// Layer represents a single image on the canvas
export interface Layer {
  id: string;
  blobUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

// Canvas size derived from selected device
export interface CanvasSize {
  width: number;
  height: number;
  deviceId: string;
  deviceName: string;
}

export interface DocumentState {
  canvasSize: CanvasSize;
  layers: Layer[];
}

// Actions to mutate document state
export interface DocumentActions {
  setDevice: (device: Device) => void;
  addLayer: (layer: Omit<Layer, 'id' | 'zIndex'>) => void;
  updateLayer: (id: string, updates: Partial<Omit<Layer, 'id'>>) => void;
  removeLayer: (id: string) => void;
}

// Generate unique ID for layers
function generateId(): string {
  return `layer-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// Initial state from default device
const defaultDevice = getDefaultDevice();
const initialState: DocumentState = {
  canvasSize: {
    width: defaultDevice.width,
    height: defaultDevice.height,
    deviceId: defaultDevice.id,
    deviceName: defaultDevice.name,
  },
  layers: [],
};

export const useDocumentStore = create<DocumentState & DocumentActions>()(
  devtools(
    (set) => ({
      ...initialState,

      setDevice: (device: Device) =>
        set(
          {
            canvasSize: {
              width: device.width,
              height: device.height,
              deviceId: device.id,
              deviceName: device.name,
            },
          },
          undefined,
          'setDevice'
        ),

      addLayer: (layer) =>
        set(
          (state) => {
            const maxZIndex = state.layers.reduce(
              (max, l) => Math.max(max, l.zIndex),
              LAYER_BASE_Z_INDEX
            );
            const newLayer: Layer = {
              ...layer,
              id: generateId(),
              zIndex: maxZIndex + 1,
            };
            return { layers: [...state.layers, newLayer] };
          },
          undefined,
          'addLayer'
        ),

      updateLayer: (id, updates) =>
        set(
          (state) => ({
            layers: state.layers.map((layer) =>
              layer.id === id ? { ...layer, ...updates } : layer
            ),
          }),
          undefined,
          'updateLayer'
        ),

      removeLayer: (id) =>
        set(
          (state) => ({
            layers: state.layers.filter((layer) => layer.id !== id),
          }),
          undefined,
          'removeLayer'
        ),
    }),
    { name: 'document-store' }
  )
);