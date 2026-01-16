import { useRef, useCallback, useEffect, useState } from 'react';
import { useDocumentStore, useViewStore, type Layer as LayerType } from '@/store';

interface LayerProps {
  layer: LayerType;
}

export function Layer({ layer }: LayerProps) {
  const { updateLayer } = useDocumentStore();
  const { selectedLayerId, selectLayer, setDragging, zoomLevel } = useViewStore();
  
  const isSelected = selectedLayerId === layer.id;
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; layerX: number; layerY: number } | null>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Select this layer
      selectLayer(layer.id);
      
      // Start drag
      setDragging(true);
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        layerX: layer.x,
        layerY: layer.y,
      };
    },
    [layer.id, layer.x, layer.y, selectLayer, setDragging]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragStartRef.current) return;

      // Calculate delta in screen space, then convert to logical space
      const deltaX = (e.clientX - dragStartRef.current.x) / zoomLevel;
      const deltaY = (e.clientY - dragStartRef.current.y) / zoomLevel;

      // Update layer position (temporary during drag - but we'll commit on mouseup)
      updateLayer(layer.id, {
        x: dragStartRef.current.layerX + deltaX,
        y: dragStartRef.current.layerY + deltaY,
      });
    },
    [layer.id, updateLayer, zoomLevel]
  );

  const handleMouseUp = useCallback(() => {
    if (!dragStartRef.current) return;
    
    dragStartRef.current = null;
    setDragging(false);
    setIsDragging(false);
    // Position already committed in handleMouseMove
    // In future stages, we'll add history snapshot here
  }, [setDragging]);

  // Attach global mouse listeners during drag
  useEffect(() => {
    if (!isDragging) return;
    
    const onMouseMove = (e: MouseEvent) => handleMouseMove(e);
    const onMouseUp = () => handleMouseUp();

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return (
    <div
      className="absolute cursor-move select-none"
      style={{
        left: layer.x,
        top: layer.y,
        width: layer.width,
        height: layer.height,
        zIndex: layer.zIndex,
        transform: `rotate(${layer.rotation}deg)`,
      }}
      onMouseDown={handleMouseDown}
    >
      <img
        src={layer.blobUrl}
        alt=""
        className="w-full h-full object-cover pointer-events-none"
        draggable={false}
      />
      {/* Selection border */}
      {isSelected && (
        <div className="absolute inset-0 border-4 border-blue-500 pointer-events-none" data-attribute="exclude-from-export" />
      )}
    </div>
  );
}