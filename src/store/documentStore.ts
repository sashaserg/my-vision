import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { getDefaultDevice, type Device } from '@/config/devices';
import {
  createInitialHistory,
  createSnapshot,
  commitHistory,
  getUndoSnapshot,
  getRedoSnapshot,
  applyUndo,
  applyRedo,
  canUndo as canUndoCheck,
  canRedo as canRedoCheck,
  type HistoryState,
  type Snapshot,
} from '@/lib/historyManager';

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

export interface DocumentSnapshot {
  layers: Layer[];
}

export interface DocumentState {
  canvasSize: CanvasSize;
  layers: Layer[];
  history: HistoryState<DocumentSnapshot>;
}

// Actions to mutate document state
export interface DocumentActions {
  setDevice: (device: Device) => void;
  addLayer: (layer: Omit<Layer, 'id' | 'zIndex'>) => void;
  updateLayer: (id: string, updates: Partial<Omit<Layer, 'id'>>) => void;
  removeLayer: (id: string) => void;
  // History actions
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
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
  history: createInitialHistory<DocumentSnapshot>(),
};

function captureState(state: DocumentState): Snapshot<DocumentSnapshot> {
  return createSnapshot({ layers: state.layers.map((l) => ({ ...l })) });
}

export const useDocumentStore = create<DocumentState & DocumentActions>()(
  devtools(
    (set, get) => ({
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

      addLayer: (layer) => {
        const state = get();

        const maxZIndex = state.layers.reduce(
          (max, l) => Math.max(max, l.zIndex),
          LAYER_BASE_Z_INDEX
        );

        const newLayer: Layer = {
          ...layer,
          id: generateId(),
          zIndex: maxZIndex + 1,
        };
       
        set(
          {
            layers: [...state.layers, newLayer],
            history: commitHistory(state.history, captureState(state)),
          },
          undefined,
          'addLayer'
        );
      },

      updateLayer: (id, updates) => {
        const state = get();

        set(
          {
            layers: state.layers.map((layer) =>
              layer.id === id ? { ...layer, ...updates } : layer
            ),
            history: commitHistory(state.history, captureState(state)),
          },
          undefined,
          'updateLayer'
        );
      },

      removeLayer: (id) => {
        const state = get();

        set(
          {
            layers: state.layers.filter((layer) => layer.id !== id),
            history: commitHistory(state.history, captureState(state)),
          },
          undefined,
          'removeLayer'
        );
      },

      undo: () => {
        const state = get();
        const prev = getUndoSnapshot(state.history);
        if (!prev) return;

        const currentState = captureState(state);
        set(
          {
            layers: prev.data.layers,
            history: applyUndo(state.history, currentState),
          },
          undefined,
          'undo'
        );
      },

      redo: () => {
        const state = get();
        const next = getRedoSnapshot(state.history);
        if (!next) return;

        const currentState = captureState(state);
        set(
          {
            layers: next.data.layers,
            history: applyRedo(state.history, currentState),
          },
          undefined,
          'redo'
        );
      },

      canUndo: () => canUndoCheck(get().history),
      canRedo: () => canRedoCheck(get().history),
    }),
    { name: 'document-store' }
  )
);