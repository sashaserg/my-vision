import { forwardRef, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useDocumentStore, useViewStore } from '@/store';

/**
 * Hook to auto-fit the canvas zoom level when device size changes.
 * Calculates optimal zoom to fit within available viewport space.
 */
function useAutoFitZoom(containerRef: React.RefObject<HTMLDivElement | null>) {
  const { canvasSize } = useDocumentStore();
  const { setZoomLevel } = useViewStore();

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const styles = getComputedStyle(container);
    const paddingX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
    const paddingY = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
    
    const availableWidth = container.clientWidth - paddingX;
    const availableHeight = container.clientHeight - paddingY;

    // Calculate zoom to fit within available space
    const fitZoom = Math.min(
      availableWidth / canvasSize.width,
      availableHeight / canvasSize.height,
      1 // Don't zoom in past 100%
    );

    // Clamp to valid zoom range
    const clampedZoom = Math.max(0.1, Math.min(1, fitZoom));
    setZoomLevel(clampedZoom);
  }, [canvasSize.width, canvasSize.height, setZoomLevel, containerRef]);
}

interface CanvasProps {
  children?: ReactNode;
}

export const Canvas = forwardRef<HTMLDivElement, CanvasProps>(
  function Canvas({ children }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const { canvasSize } = useDocumentStore();
    const { zoomLevel, selectLayer } = useViewStore();

    useAutoFitZoom(containerRef);

    // Calculate scaled dimensions for display
    const scaledWidth = canvasSize.width * zoomLevel;
    const scaledHeight = canvasSize.height * zoomLevel;

    const handleCanvasClick = useCallback(
      (e: React.MouseEvent) => {
        // Only handle clicks on the canvas background (not on layers)
        if (e.target !== e.currentTarget) return;

        // Deselect when clicking empty canvas area
        selectLayer(null);
      },
      [selectLayer]
    );

    return (
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto bg-neutral-800 flex items-center justify-center p-8"
      >
        {/* Canvas wrapper - handles zoom transform */}
        <div
          className="relative"
          style={{
            width: scaledWidth,
            height: scaledHeight,
          }}
        >
          {/* Device area - the actual wallpaper canvas */}
          <div
            ref={ref}
            className="absolute inset-0 bg-white shadow-2xl overflow-hidden"
            style={{
              width: canvasSize.width,
              height: canvasSize.height,
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top left',
            }}
            onClick={handleCanvasClick}
          >
            {children}
          </div>
        </div>
      </div>
    );
  }
);