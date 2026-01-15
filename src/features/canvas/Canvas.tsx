import { forwardRef, type ReactNode } from 'react';
import { useDocumentStore, useViewStore } from '@/store';

interface CanvasProps {
  children?: ReactNode;
}

export const Canvas = forwardRef<HTMLDivElement, CanvasProps>(
  function Canvas({ children }, ref) {
    const { canvasSize } = useDocumentStore();
    const { zoomLevel } = useViewStore();

    // Calculate scaled dimensions for display
    const scaledWidth = canvasSize.width * zoomLevel;
    const scaledHeight = canvasSize.height * zoomLevel;

    return (
      <div className="flex-1 overflow-auto bg-neutral-800 flex items-center justify-center p-8">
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
          >
            {children}
          </div>
        </div>
      </div>
    );
  }
);