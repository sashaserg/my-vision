import { useRef, useCallback, useState } from 'react';
import Moveable from 'react-moveable';
import { useHotkeys } from 'react-hotkeys-hook';
import type { OnDrag, OnDragEnd, OnResize, OnResizeEnd, OnRotate, OnRotateEnd } from 'react-moveable';
import { useDocumentStore, useViewStore, type Layer as LayerType } from '@/store';

const ROTATION_SNAP_DEGREES = 15;

// ============================================================================
// Drag Hook
// ============================================================================

function useDrag(
  layer: LayerType,
  targetRef: React.RefObject<HTMLDivElement | null>
) {
  const { updateLayer } = useDocumentStore();

  const onDrag = useCallback(
    ({ beforeTranslate }: OnDrag) => {
      if (!targetRef.current) return;
      const [dx, dy] = beforeTranslate;
      targetRef.current.style.left = `${layer.x + dx}px`;
      targetRef.current.style.top = `${layer.y + dy}px`;
    },
    [targetRef, layer.x, layer.y]
  );

  const onDragEnd = useCallback(
    ({ lastEvent }: OnDragEnd & { lastEvent: OnDrag | null }) => {
      if (!lastEvent) return;
      
      // History is automatically saved by the store middleware
      const [dx, dy] = lastEvent.beforeTranslate;
      updateLayer(layer.id, {
        x: layer.x + dx,
        y: layer.y + dy,
      });
    },
    [layer.id, layer.x, layer.y, updateLayer]
  );

  return { onDrag, onDragEnd };
}

// ============================================================================
// Resize Hook
// ============================================================================

function useResize(
  layer: LayerType,
  targetRef: React.RefObject<HTMLDivElement | null>
) {
  const { updateLayer } = useDocumentStore();

  const onResize = useCallback(
    ({ width, height, drag }: OnResize) => {
      if (!targetRef.current) return;
      const [dx, dy] = drag.beforeTranslate;
      targetRef.current.style.width = `${width}px`;
      targetRef.current.style.height = `${height}px`;
      targetRef.current.style.left = `${layer.x + dx}px`;
      targetRef.current.style.top = `${layer.y + dy}px`;
    },
    [targetRef, layer.x, layer.y]
  );

  const onResizeEnd = useCallback(
    ({ lastEvent }: OnResizeEnd & { lastEvent: OnResize | null }) => {
      if (!lastEvent) return;
      
      const { width, height, drag } = lastEvent;
      const [dx, dy] = drag.beforeTranslate;
      updateLayer(layer.id, {
        width,
        height,
        x: layer.x + dx,
        y: layer.y + dy,
      });
    },
    [layer.id, layer.x, layer.y, updateLayer]
  );

  return { onResize, onResizeEnd };
}

// ============================================================================
// Rotate Hook
// ============================================================================

function useRotate(
  layer: LayerType,
  targetRef: React.RefObject<HTMLDivElement | null>
) {
  const { updateLayer } = useDocumentStore();

  const onRotate = useCallback(
    ({ beforeRotation }: OnRotate) => {
      if (!targetRef.current) return;
      targetRef.current.style.transform = `rotate(${beforeRotation}deg)`;
    },
    [targetRef]
  );

  const onRotateEnd = useCallback(
    ({ lastEvent }: OnRotateEnd & { lastEvent: OnRotate | null }) => {
      if (!lastEvent) return;
      updateLayer(layer.id, { rotation: lastEvent.beforeRotation });
    },
    [layer.id, updateLayer]
  );

  return { onRotate, onRotateEnd };
}

// ============================================================================
// Shift Key Detection Hook
// ============================================================================

function useShiftKey() {
  const [isShiftPressed, setIsShiftPressed] = useState(false);

  // Track shift key down
  useHotkeys('shift', () => setIsShiftPressed(true), { keydown: true, keyup: false }, []);
  
  // Track shift key up
  useHotkeys('shift', () => setIsShiftPressed(false), { keydown: false, keyup: true }, []);

  return isShiftPressed;
}

// ============================================================================
// Layer Component
// ============================================================================

interface LayerProps {
  layer: LayerType;
}

export function Layer({ layer }: LayerProps) {
  const { selectedLayerId, selectLayer, zoomLevel } = useViewStore();
  
  const isSelected = selectedLayerId === layer.id;
  const targetRef = useRef<HTMLDivElement>(null);
  const isShiftPressed = useShiftKey();

  // Transform hooks
  const { onDrag, onDragEnd } = useDrag(layer, targetRef);
  const { onResize, onResizeEnd } = useResize(layer, targetRef);
  const { onRotate, onRotateEnd } = useRotate(layer, targetRef);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      selectLayer(layer.id);
    },
    [layer.id, selectLayer]
  );

  return (
    <>
      <div
        ref={targetRef}
        className="absolute select-none"
        style={{
          left: layer.x,
          top: layer.y,
          width: layer.width,
          height: layer.height,
          zIndex: layer.zIndex,
          transform: `rotate(${layer.rotation}deg)`,
        }}
        onClick={handleClick}
      >
        <img
          src={layer.blobUrl}
          alt=""
          className="w-full h-full object-cover pointer-events-none"
          draggable={false}
        />
        {/* Selection border - excluded from export */}
        {isSelected && (
          <div 
            className="absolute inset-0 border-4 border-blue-500 pointer-events-none" 
            data-attribute="exclude-from-export" 
          />
        )}
      </div>
      
      {/* Moveable controls - only shown when selected */}
      {isSelected && (
        <Moveable
          key={`${layer.x}-${layer.y}-${layer.width}-${layer.height}-${layer.rotation}`}
          target={targetRef}
          draggable={true}
          resizable={true}
          rotatable={true}
          keepRatio={isShiftPressed}
          throttleDrag={0}
          throttleResize={0}
          throttleRotate={isShiftPressed ? ROTATION_SNAP_DEGREES : 0}
          zoom={1 / zoomLevel}
          origin={false}
          padding={{ left: 0, top: 0, right: 0, bottom: 0 }}
          onDrag={onDrag}
          onDragEnd={onDragEnd}
          onResize={onResize}
          onResizeEnd={onResizeEnd}
          onRotate={onRotate}
          onRotateEnd={onRotateEnd}
        />
      )}
    </>
  );
}