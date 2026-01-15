import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Zoom constraints
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;
const ZOOM_DEFAULT = 1;

// View state - ephemeral, does not go into undo
export interface ViewState {
  selectedLayerId: string | null;
  hoveredLayerId: string | null;
  isDragging: boolean;
  zoomLevel: number;
}

export interface ViewActions {
  selectLayer: (id: string | null) => void;
  hoverLayer: (id: string | null) => void;
  setDragging: (isDragging: boolean) => void;
  setZoomLevel: (zoom: number) => void;
}

const initialState: ViewState = {
  selectedLayerId: null,
  hoveredLayerId: null,
  isDragging: false,
  zoomLevel: ZOOM_DEFAULT,
};

export const useViewStore = create<ViewState & ViewActions>()(
  devtools(
    (set) => ({
      ...initialState,

      selectLayer: (id) =>
        set({ selectedLayerId: id }, undefined, 'selectLayer'),

      hoverLayer: (id) =>
        set({ hoveredLayerId: id }, undefined, 'hoverLayer'),

      setDragging: (isDragging) =>
        set({ isDragging }, undefined, 'setDragging'),

      setZoomLevel: (zoomLevel) =>
        set({ zoomLevel: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoomLevel)) }, undefined, 'setZoomLevel'),
    }),
    { name: 'view-store' }
  )
);