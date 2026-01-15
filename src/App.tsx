import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Canvas, DeviceSelector, DropZone, ImageUpload, Layer } from '@/features/canvas';
import { useDocumentStore, useViewStore } from '@/store';
import { exportAsPng } from '@/lib/exportPipeline';
import { Download, ZoomIn, ZoomOut } from 'lucide-react';

// Zoom settings
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;
const ZOOM_STEP = 0.1;
const ZOOM_PERCENTAGE_MULTIPLIER = 100;

function App() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  
  const { layers, canvasSize } = useDocumentStore();
  const { zoomLevel, setZoomLevel } = useViewStore();

  const handleExport = async () => {
    if (!canvasRef.current) return;
    
    setIsExporting(true);
  
    const result = await exportAsPng({
      element: canvasRef.current,
      canvasSize,
    });
    
    if (!result.success) {
      console.error('Export failed:', result.error);
      alert(`Export failed: ${result.error}`);
    }
    
    setIsExporting(false);
  };

  const handleZoomIn = () => setZoomLevel(zoomLevel + ZOOM_STEP);
  const handleZoomOut = () => setZoomLevel(zoomLevel - ZOOM_STEP);

  // Sort layers by zIndex for rendering
  const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="h-screen flex flex-col bg-background text-foreground">
      {/* Toolbar */}
      <header className="border-b px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold">Vision Board Builder</h1>
          <DeviceSelector />
        </div>
        
        <div className="flex items-center gap-2">
          <ImageUpload />
          
          {/* Zoom controls */}
          <div className="flex items-center gap-1 border rounded-md">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomOut}
              disabled={zoomLevel <= ZOOM_MIN}
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-sm w-12 text-center">
              {Math.round(zoomLevel * ZOOM_PERCENTAGE_MULTIPLIER)}%
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomIn}
              disabled={zoomLevel >= ZOOM_MAX}
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>

          <Button
            onClick={handleExport}
            disabled={isExporting || layers.length === 0}
            size="sm"
          >
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? 'Exporting...' : 'Export PNG'}
          </Button>
        </div>
      </header>

      {/* Canvas area with drop zone */}
      <DropZone>
        <Canvas ref={canvasRef}>
          {sortedLayers.map((layer) => (
            <Layer key={layer.id} layer={layer} />
          ))}
          
          {/* Empty state */}
          {layers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <p>Drop images here or click "Add Image" to get started</p>
            </div>
          )}
        </Canvas>
      </DropZone>

      {/* Status bar */}
      <footer className="border-t px-4 py-1 text-xs text-muted-foreground flex items-center justify-between">
        <span>
          {canvasSize.deviceName} ({canvasSize.width}×{canvasSize.height})
        </span>
        <span>
          {layers.length} layer{layers.length !== 1 ? 's' : ''}
        </span>
      </footer>
    </div>
  );
}

export default App;
